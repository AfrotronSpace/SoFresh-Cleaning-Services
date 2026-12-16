-- Client decision (16 Dec 2026): the two ad landing pages show a price, as on
-- the samples, instead of "Quote":
--
--   /restoration-deep-clean  -> From £350
--   /after-builders-clean    -> From £350 (depending on size & condition)
--
-- The medallion on both pages reads Service.priceMode + price, so this is a
-- data change only. Each UPDATE matches the quote-only state exactly, so a
-- price already set in Admin -> Services is left alone.

UPDATE "Service" SET "priceMode" = 'FROM', "price" = 350
WHERE "slug" = 'restoration-deep-clean' AND "priceMode" = 'QUOTE_ONLY' AND "price" IS NULL;

UPDATE "Service" SET "priceMode" = 'FROM', "price" = 350
WHERE "slug" = 'after-builders-cleaning' AND "priceMode" = 'QUOTE_ONLY' AND "price" IS NULL;
