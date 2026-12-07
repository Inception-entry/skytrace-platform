FROM ghcr.io/astral-sh/uv:0.13.13 AS uv

FROM python:3.12-slim

COPY --from=uv /uv /uvx /bin/

WORKDIR /app

ARG INSTALL_VISION=0

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON=/usr/local/bin/python \
    UV_PYTHON_DOWNLOADS=never

RUN set -eux; \
    apt_retry() { apt-get -o Acquire::Retries=5 -o Acquire::http::Timeout=30 "$@"; }; \
    i=0; \
    until apt_retry update; do \
      i=$((i + 1)); \
      [ "$i" -ge 5 ] && exit 1; \
      sleep $((i * 8)); \
    done; \
    apt_retry upgrade -y --no-install-recommends; \
    apt_retry install -y --no-install-recommends ffmpeg; \
    rm -rf /var/lib/apt/lists/*

# 1. 在基础镜像层，强制忽略并升级全局系统解释器的 setuptools
RUN pip install --no-cache-dir --break-system-packages --ignore-installed --upgrade "setuptools>=78.1.1"

COPY pyproject.toml uv.lock ./

RUN uv --version \
    && sha256sum pyproject.toml uv.lock \
    && uv lock --check -v

RUN if [ "$INSTALL_VISION" = "1" ]; then \
      uv sync --locked --group vision --no-dev --no-install-project; \
    else \
      uv sync --locked --no-dev --no-install-project; \
    fi

COPY app ./app
RUN if [ "$INSTALL_VISION" = "1" ]; then \
      uv sync --locked --group vision --no-dev; \
    else \
      uv sync --locked --no-dev; \
    fi \
    && uv cache clean

# 1. 物理删除系统全局里所有可能残留的 70.3.0 元数据
RUN rm -rf /usr/local/lib/python3.12/site-packages/setuptools-70.3.0* \
           /usr/local/lib/python3.12/site-packages/setuptools \
           /usr/lib/python3/dist-packages/setuptools*

# 2. 干净利落地使用 uv pip 升级虚拟环境中的 setuptools（不依赖 venv 自带 pip）
RUN uv pip install --system --no-cache-dir --upgrade "setuptools>=78.1.1" \
    && uv pip install --no-cache-dir --upgrade "setuptools>=78.1.1"

ENV PATH="/app/.venv/bin:$PATH" \
    HOME=/tmp

RUN groupadd --gid 10001 skytrace \
    && useradd --uid 10001 --gid 10001 --no-create-home --shell /usr/sbin/nologin skytrace \
    && chown -R 10001:10001 /app
USER 10001:10001

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]