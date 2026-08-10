-- Run once in phpMyAdmin after deploying the backend change.
-- It assigns photos to the 14 listing IDs shown in the production database.
-- Existing image rows are kept unchanged.

INSERT INTO listing_images (listing_id, image_path, is_primary, created)
SELECT source.listing_id, source.image_path, 1, NOW()
FROM (
    SELECT 3 AS listing_id, 'img/listings/1786116452_pexels-lwhphoto-18153132.jpg' AS image_path
    UNION ALL SELECT 4, 'img/listings/1786116911_pexels-phat-tr-ng-1662052981-38035093.jpg'
    UNION ALL SELECT 5, 'img/listings/1786114620_marlene-celine-nordvik-5q1KnUjtjaM-unsplash.jpg'
    UNION ALL SELECT 6, 'img/listings/1786113421_mika-baumeister-PL7K02i4s9g-unsplash.jpg'
    UNION ALL SELECT 7, 'img/listings/1786113481_pierre-chatel-innocenti-gxyeia7Syuk-unsplash.jpg'
    UNION ALL SELECT 8, 'img/listings/1786113421_mika-baumeister-PL7K02i4s9g-unsplash.jpg'
    UNION ALL SELECT 9, 'img/listings/1786115850_malcolm-shadrach-_r80LCluvVM-unsplash.jpg'
    UNION ALL SELECT 10, 'img/listings/1786113481_pierre-chatel-innocenti-gxyeia7Syuk-unsplash.jpg'
    UNION ALL SELECT 11, 'img/listings/1786114432_isaac-quesada-s34TlUTPIf4-unsplash.jpg'
    UNION ALL SELECT 12, 'img/listings/1786116695_pexels-akram-bouchar-106103116-10357202.jpg'
    UNION ALL SELECT 13, 'img/listings/1786115850_malcolm-shadrach-_r80LCluvVM-unsplash.jpg'
    UNION ALL SELECT 14, 'img/listings/1786116483_pexels-lwhphoto-18153132.jpg'
    UNION ALL SELECT 15, 'img/listings/1786116499_pexels-kimsanxw-46102905-17550172.jpg'
    UNION ALL SELECT 23, 'img/listings/1786116695_pexels-akram-bouchar-106103116-10357202.jpg'
    UNION ALL SELECT 24, 'img/listings/1786116713_pexels-mahmoud-zakariya-2154822140-34604972.jpg'
    UNION ALL SELECT 25, 'img/listings/1786116748_pexels-dirar-2151182219-33308568.jpg'
    UNION ALL SELECT 26, 'img/listings/1786281066_pexels-tubarones-15407615.jpg'
    UNION ALL SELECT 29, 'img/listings/1786282032_pexels-tubarones-15407615.jpg'
) AS source
JOIN listings ON listings.id = source.listing_id
WHERE NOT EXISTS (
    SELECT 1
    FROM listing_images
    WHERE listing_images.listing_id = source.listing_id
);
