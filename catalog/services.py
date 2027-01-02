from django.db.models import Prefetch

from .models import Instrument, NewsletterSubscriber, Offer, PricePoint


def serialize_instrument(instrument: Instrument) -> dict:
    offers = [
        {
            'storeId': offer.store.slug,
            'storeName': offer.store.name,
            'city': offer.store.city,
            'shipping': offer.store.shipping,
            'warranty': offer.store.warranty,
            'inStock': offer.in_stock,
            'price': offer.price,
            'url': offer.offer_url,
        }
        for offer in instrument.offers.all()
    ]
    history_12m = [point.price for point in instrument.price_points.all()]

    return {
        'id': instrument.slug,
        'category': instrument.category.slug,
        'categoryLabel': instrument.category.name,
        'subcat': instrument.subcategory.slug,
        'subcatLabel': instrument.subcategory.name,
        'brand': instrument.brand.name,
        'name': instrument.name,
        'sku': instrument.sku,
        'price': instrument.price,
        'oldPrice': instrument.old_price,
        'discountPct': instrument.discount_pct,
        'shops': instrument.shops_count,
        'offerCount': len(offers),
        'tag': instrument.tag,
        'tagLight': instrument.tag_light,
        'popularRank': instrument.popular_rank,
        'image': f'/static/{instrument.image_path}',
        'alt': instrument.image_alt or f'{instrument.brand.name} {instrument.name}',
        'note': instrument.note,
        'specs': instrument.specs,
        'offers': offers,
        'history12m': history_12m,
    }


def get_instruments_queryset():
    return (
        Instrument.objects.select_related('category', 'subcategory', 'brand')
        .prefetch_related(
            Prefetch('offers', queryset=Offer.objects.select_related('store').order_by('price')),
            Prefetch('price_points', queryset=PricePoint.objects.order_by('month_index')),
        )
        .order_by('popular_rank', 'name')
    )


def build_catalog_payload(category_slug: str | None = None) -> dict:
    qs = get_instruments_queryset()
    if category_slug:
        qs = qs.filter(category__slug=category_slug)
    items = [serialize_instrument(inst) for inst in qs]
    return {
        'items': items,
        'byId': {item['id']: item for item in items},
    }


def subscribe_email(email: str) -> tuple[NewsletterSubscriber, bool]:
    normalized = email.strip().lower()
    return NewsletterSubscriber.objects.get_or_create(email=normalized)
