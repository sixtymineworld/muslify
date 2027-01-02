from django.urls import path

from . import views

app_name = 'catalog'

urlpatterns = [
    path('', views.index_view, name='index'),
    path('index.html', views.index_view, name='index_html'),
    path('strings/', views.strings_view, name='strings'),
    path('strings.html', views.strings_view, name='strings_html'),
    path('product/', views.product_view, name='product'),
    path('product.html', views.product_view, name='product_html'),
    path('api/products/', views.api_products, name='api_products'),
    path('api/products/<slug:slug>/', views.api_product_detail, name='api_product_detail'),
    path('api/newsletter/', views.api_newsletter_subscribe, name='api_newsletter'),
]
