from __future__ import annotations

import base64
import io
import os
import threading
from typing import Any, Callable, Optional, cast

from flask import Blueprint, jsonify, request

try: 
    import torch
except ImportError:  
    torch = None  

try:  
    from PIL import Image
except ImportError: 
    Image = None 

try: 
    from diffusers.pipelines.stable_diffusion_xl.pipeline_stable_diffusion_xl_img2img import (
        StableDiffusionXLImg2ImgPipeline,
    )
    HAS_DIFFUSERS = True
except ImportError:  
    StableDiffusionXLImg2ImgPipeline = None  
    HAS_DIFFUSERS = False


PRIMARY_MODEL_ID = "Lykon/animagine-xl-3.0"
FALLBACK_MODEL_ID = "stabilityai/stable-diffusion-xl-base-1.0"
DEFAULT_PROMPT = (
    "flat lines, cartoony but sharp with lighter colours and more structured, "
    "drawn less realistic, wii sports inspired"
)

cartoonify_bp = Blueprint("cartoonify", __name__, url_prefix="/cartoonify")


class _PipelineWrapper:

    def __init__(self) -> None:
        self._pipe: Optional[Any] = None
        self._lock = threading.Lock()

    def _load_pipeline(self, model_id: str) -> Any:
        if torch is None or StableDiffusionXLImg2ImgPipeline is None:
            raise RuntimeError("Diffusion dependencies are not available")

        device = "cuda" if torch.cuda.is_available() else "cpu"
        dtype = torch.float16 if device == "cuda" else torch.float32
        auth_token = os.getenv("HUGGINGFACE_TOKEN")

        kwargs: dict[str, Any] = {"torch_dtype": dtype}
        if auth_token:
            kwargs["use_auth_token"] = auth_token

        pipe = StableDiffusionXLImg2ImgPipeline.from_pretrained(model_id, **kwargs)
        pipe = pipe.to(device)

        disable_safety = os.getenv("DISABLE_SAFETY_CHECKER", "0") == "1"
        if disable_safety and hasattr(pipe, "safety_checker"):
            def _skip_safety(images, clip_input):
                return images, [False] * len(images)

            pipe.safety_checker = cast(Callable[..., Any], _skip_safety)

        return pipe

    def get(self) -> Any:
        if self._pipe is not None:
            return self._pipe

        with self._lock:
            if self._pipe is not None:
                return self._pipe

            try:
                pipe = self._load_pipeline(PRIMARY_MODEL_ID)
            except Exception:
                pipe = self._load_pipeline(FALLBACK_MODEL_ID)

            self._pipe = pipe
            return self._pipe


_pipeline_wrapper = _PipelineWrapper()


@cartoonify_bp.post("")
def cartoonify():
    if torch is None or Image is None or not HAS_DIFFUSERS:
        return jsonify({"error": "Avatar generation service unavailable"}), 503

    if "image" not in request.files:
        return jsonify({"error": "Field 'image' is required"}), 400

    init_file = request.files["image"]
    if init_file.filename == "":
        return jsonify({"error": "Uploaded file has no name"}), 400

    try:
        init_image = Image.open(init_file.stream).convert("RGB")
    except Exception:
        return jsonify({"error": "Failed to read image"}), 400

    prompt = request.form.get("prompt", DEFAULT_PROMPT)

    max_side = 1024
    init_image.thumbnail((max_side, max_side))

    try:
        pipe = _pipeline_wrapper.get()
    except Exception as exc:
        return jsonify({"error": f"Failed to load diffusion model: {exc}"}), 503

    try:
        with _pipeline_wrapper._lock:  
            result = pipe(
                prompt=prompt,
                image=init_image,
                strength=float(request.form.get("strength", 0.2)),
                guidance_scale=float(request.form.get("guidance_scale", 8.5)),
            )
    except Exception:
        return jsonify({"error": "Failed to generate avatar"}), 500

    images = getattr(result, "images", None)
    if not images:
        return jsonify({"error": "Avatar generation produced no images"}), 500

    output_image = images[0]
    buffer = io.BytesIO()
    output_image.save(buffer, format="PNG")
    encoded = base64.b64encode(buffer.getvalue()).decode("ascii")

    return jsonify({"avatar": f"data:image/png;base64,{encoded}"})
