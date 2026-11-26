from django.urls import path

from . import consumers

websocket_urlpatterns = [
    path("ws/staff/", consumers.StaffQueueConsumer.as_asgi()),
    path("ws/staff/<slug:branch_slug>/", consumers.StaffQueueConsumer.as_asgi()),
]
