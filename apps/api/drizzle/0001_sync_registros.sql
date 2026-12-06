CREATE TABLE "registros" (
	"tabela" text NOT NULL,
	"id" text NOT NULL,
	"dados" jsonb NOT NULL,
	"updated_at" bigint NOT NULL,
	"device_id" text NOT NULL,
	"deleted_at" bigint,
	"cursor" bigserial NOT NULL,
	CONSTRAINT "registros_tabela_id_pk" PRIMARY KEY("tabela","id")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "registros_cursor_idx" ON "registros" USING btree ("cursor");