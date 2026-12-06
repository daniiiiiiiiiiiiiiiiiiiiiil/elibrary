"""Combined frontend and backend for local development without a gateway."""
from .api import create_api
from .web import install_web

app = create_api()
install_web(app)
