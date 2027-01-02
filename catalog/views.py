import json

from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.http import HttpRequest, HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404, render
from django.views.decorators.http import require_GET, require_POST

from .services import build_catalog_payload, get_instruments_queryset, serialize_instrument, subscribe_email


def index_view(request: HttpRequest) -> HttpResponse:
    instruments = list(get_instruments_queryset())
    payload = {
        'items': [serialize_instrument(inst) for inst in instruments],
    }
    payload['byId'] = {item['id']: item for item in payload['items']}
    return render(
        request,
        'catalog/index.html',
        {
            'instruments': instruments[:8],
            'catalog_json': payload,
        },
    )


def strings_view(request: HttpRequest) -> HttpResponse:
    payload = build_catalog_payload()
    return render(
        request,
        'catalog/strings.html',
        {
            'catalog_json': payload,
        },
    )


def product_view(request: HttpRequest) -> HttpResponse:
    payload = build_catalog_payload()
    return render(
        request,
        'catalog/product.html',
        {
            'catalog_json': payload,
        },
    )


@require_GET
def api_products(request: HttpRequest) -> JsonResponse:
    category = request.GET.get('category') or None
    payload = build_catalog_payload(category_slug=category)
    return JsonResponse(payload)


@require_GET
def api_product_detail(request: HttpRequest, slug: str) -> JsonResponse:
    instrument = get_object_or_404(get_instruments_queryset(), slug=slug)
    return JsonResponse(serialize_instrument(instrument))


@require_POST
def api_newsletter_subscribe(request: HttpRequest) -> JsonResponse:
    try:
        body = json.loads(request.body.decode('utf-8')) if request.body else {}
    except (UnicodeDecodeError, json.JSONDecodeError):
        return JsonResponse({'ok': False, 'error': 'Некоректний формат запиту.'}, status=400)

    email = str(body.get('email') or request.POST.get('email') or '').strip()
    try:
        validate_email(email)
    except ValidationError:
        return JsonResponse({'ok': False, 'error': 'Вкажіть коректну електронну адресу.'}, status=400)

    _, created = subscribe_email(email)
    return JsonResponse(
        {
            'ok': True,
            'created': created,
            'message': 'Підписку оформлено.' if created else 'Ви вже підписані на оновлення.',
        }
    )
