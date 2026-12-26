-- Checks the rules that Prisma's schema cannot express. Everything is rolled back.
BEGIN;

INSERT INTO "user" ("id", "name", "email", "updatedAt") VALUES
  ('test_A', 'A', 'a@constraints.test', now()),
  ('test_b', 'B', 'b@constraints.test', now()),
  ('test_c', 'C', 'c@constraints.test', now());
INSERT INTO "list" ("id", "name", "updatedAt") VALUES ('test_list', 'List', now());

CREATE FUNCTION pg_temp.expect_rejected(label text, statement text) RETURNS void AS $$
BEGIN
  BEGIN
    EXECUTE statement;
  EXCEPTION WHEN check_violation OR unique_violation THEN
    RETURN;
  END;
  RAISE EXCEPTION 'Constraint missing: % was accepted', label;
END;
$$ LANGUAGE plpgsql;

-- Valid rows. Upper case sorts before lower case, as in JavaScript.
INSERT INTO "friendship" ("userLowId", "userHighId", "requesterId") VALUES ('test_A', 'test_b', 'test_b');
INSERT INTO "list_member" ("listId", "userId", "role") VALUES
  ('test_list', 'test_A', 'OWNER'),
  ('test_list', 'test_b', 'EDITOR');
INSERT INTO "watchlist_item" ("id", "userId", "mediaType", "tmdbId", "updatedAt") VALUES
  ('test_w1', 'test_A', 'MOVIE', 1, now()),
  ('test_w2', 'test_A', 'TV', 1, now());

SELECT pg_temp.expect_rejected('a reversed friendship',
  $q$INSERT INTO "friendship" ("userLowId", "userHighId", "requesterId") VALUES ('test_b', 'test_A', 'test_A')$q$);
SELECT pg_temp.expect_rejected('a duplicate friendship',
  $q$INSERT INTO "friendship" ("userLowId", "userHighId", "requesterId") VALUES ('test_A', 'test_b', 'test_A')$q$);
SELECT pg_temp.expect_rejected('a friendship with oneself',
  $q$INSERT INTO "friendship" ("userLowId", "userHighId", "requesterId") VALUES ('test_A', 'test_A', 'test_A')$q$);
SELECT pg_temp.expect_rejected('a request from a third person',
  $q$INSERT INTO "friendship" ("userLowId", "userHighId", "requesterId") VALUES ('test_b', 'test_c', 'test_A')$q$);
SELECT pg_temp.expect_rejected('a second list owner',
  $q$INSERT INTO "list_member" ("listId", "userId", "role") VALUES ('test_list', 'test_c', 'OWNER')$q$);
SELECT pg_temp.expect_rejected('a duplicate watchlist title',
  $q$INSERT INTO "watchlist_item" ("id", "userId", "mediaType", "tmdbId", "updatedAt") VALUES ('test_w3', 'test_A', 'MOVIE', 1, now())$q$);

ROLLBACK;
