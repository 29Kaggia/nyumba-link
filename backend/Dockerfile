FROM php:8.3-cli AS base

RUN apt-get update \
    && apt-get install -y --no-install-recommends libicu-dev libonig-dev unzip \
    && docker-php-ext-install intl mbstring pdo_mysql \
    && rm -rf /var/lib/apt/lists/*

FROM base AS dependencies

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --prefer-dist --no-interaction --optimize-autoloader

FROM base

WORKDIR /var/www/html
COPY . .
COPY --from=dependencies /app/vendor ./vendor

RUN mkdir -p logs tmp webroot/img/listings webroot/uploads/listings \
    && chown -R www-data:www-data logs tmp webroot/img webroot/uploads

EXPOSE 8080

CMD ["sh", "-c", "php -S 0.0.0.0:${PORT:-8080} -t webroot webroot/index.php"]
