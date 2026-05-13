"""
URL configuration for media app.
"""

from django.urls import path
from . import views

app_name = 'media'

urlpatterns = [
    # ===== DOCUMENT ENDPOINTS =====
    path('upload/', views.DocumentUploadView.as_view(), name='document_upload'),
    path('documents/', views.DocumentListView.as_view(), name='document_list'),
    path('documents/<uuid:doc_id>/', views.DocumentDetailView.as_view(), name='document_detail'),
    path('documents/<uuid:doc_id>/update/', views.DocumentUpdateView.as_view(), name='document_update'),
    path('documents/<uuid:doc_id>/delete/', views.DocumentDeleteView.as_view(), name='document_delete'),

    # ===== IMAGE LIBRARY ENDPOINTS =====
    path('images/upload/', views.ImageUploadView.as_view(), name='image_upload'),
    path('images/', views.ImageListView.as_view(), name='image_list'),
    path('images/<uuid:image_id>/', views.ImageDetailView.as_view(), name='image_detail'),
    path('images/<uuid:image_id>/update/', views.ImageUpdateView.as_view(), name='image_update'),
    path('images/<uuid:image_id>/delete/', views.ImageDeleteView.as_view(), name='image_delete'),
]
