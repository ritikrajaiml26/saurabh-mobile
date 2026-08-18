from .data import SHOP_INFO, CATEGORIES, DEHRI_LOCATIONS

def shop_context(request):
    return {
        'shop': SHOP_INFO,
        'global_categories': CATEGORIES,
        'delivery_locations': DEHRI_LOCATIONS,
    }
