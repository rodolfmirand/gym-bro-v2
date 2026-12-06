CREATE TABLE "inscricoes_push" (
	"endpoint" text PRIMARY KEY NOT NULL,
	"p256dh" text NOT NULL,
	"auth" text NOT NULL,
	"agendado_para" bigint,
	"url" text,
	"atualizada_em" timestamp with time zone DEFAULT now() NOT NULL
);
