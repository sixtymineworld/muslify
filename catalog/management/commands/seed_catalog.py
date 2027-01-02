import json
import subprocess
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils.text import slugify

from catalog.models import Brand, Category, Instrument, Offer, PricePoint, Store, Subcategory

MONTHS_UK = [
    'Січ', 'Лют', 'Бер', 'Кві', 'Тра', 'Чер',
    'Лип', 'Сер', 'Вер', 'Жов', 'Лис', 'Гру',
]


def load_js_products(base_dir: Path) -> list[dict]:
    js_path = base_dir / 'js' / 'products-db.js'
    script = (
        'global.window = {};'
        f'require({json.dumps(str(js_path))});'
        'console.log(JSON.stringify(window.MuslifyProducts.all));'
    )
    result = subprocess.run(
        ['node', '-e', script],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(result.stdout)


class Command(BaseCommand):
    help = 'Заповнює базу даних інструментами, магазинами, пропозиціями та історією цін із js/products-db.js'

    @transaction.atomic
    def handle(self, *args, **options):
        items = load_js_products(Path(settings.BASE_DIR))

        created_count = 0
        for item in items:
            category, _ = Category.objects.update_or_create(
                slug=item['category'],
                defaults={'name': item['categoryLabel']},
            )
            subcategory, _ = Subcategory.objects.update_or_create(
                slug=item['subcat'],
                defaults={
                    'category': category,
                    'name': item['subcatLabel'],
                },
            )
            brand, _ = Brand.objects.update_or_create(
                slug=slugify(item['brand']),
                defaults={'name': item['brand']},
            )

            instrument, created = Instrument.objects.update_or_create(
                slug=item['id'],
                defaults={
                    'category': category,
                    'subcategory': subcategory,
                    'brand': brand,
                    'name': item['name'],
                    'sku': item.get('sku', ''),
                    'price': item['price'],
                    'old_price': item.get('oldPrice', 0),
                    'discount_pct': item.get('discountPct', 0),
                    'shops_count': item.get('shops', 0),
                    'tag': item.get('tag', ''),
                    'tag_light': bool(item.get('tagLight', False)),
                    'popular_rank': item.get('popularRank', 99),
                    'image_path': item['image'],
                    'image_alt': item.get('alt', ''),
                    'note': item.get('note', ''),
                    'specs': item.get('specs', []),
                },
            )
            if created:
                created_count += 1

            for offer_data in item.get('offers', []):
                store, _ = Store.objects.update_or_create(
                    slug=offer_data['storeId'],
                    defaults={
                        'name': offer_data['storeName'],
                        'city': offer_data.get('city', ''),
                        'shipping': offer_data.get('shipping', ''),
                        'warranty': offer_data.get('warranty', ''),
                    },
                )
                Offer.objects.update_or_create(
                    instrument=instrument,
                    store=store,
                    defaults={
                        'price': offer_data['price'],
                        'in_stock': bool(offer_data.get('inStock', True)),
                    },
                )

            for idx, price_val in enumerate(item.get('history12m', []), start=1):
                label = MONTHS_UK[idx - 1] if idx <= len(MONTHS_UK) else str(idx)
                PricePoint.objects.update_or_create(
                    instrument=instrument,
                    month_index=idx,
                    defaults={
                        'month_label': label,
                        'price': price_val,
                    },
                )

        self.stdout.write(
            self.style.SUCCESS(
                f'Готово: оброблено {len(items)} інструментів (нових: {created_count}).'
            )
        )
