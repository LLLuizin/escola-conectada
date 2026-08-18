# Escola Conectada — site futurista

Projeto estático com HTML/CSS/JS e autenticação real via Supabase.

## 1. Arquivos

- `index.html` — estrutura do site
- `style.css` — visual futurista preto/azul
- `app.js` — login/cadastro
- `config.js` — configuração pública do Supabase

## 2. Ativar login real

1. Crie um projeto no Supabase.
2. Em **Authentication > Providers**, habilite **Email**.
3. Em **Project Settings > API**, copie:
   - Project URL
   - Publishable key
4. Abra `config.js` e coloque esses dois valores.
5. Rode o site por um servidor local, não abrindo o HTML diretamente com `file://`.

Exemplo com Python:

```bash
cd escola-conectada
python3 -m http.server 5500
```

Depois abra:

`http://localhost:5500`

## 3. Importante

A senha não é salva no `config.js` nem no seu frontend. O Supabase Auth gerencia a autenticação.

Não coloque uma chave `service_role` no navegador.

## 4. Próxima etapa: matrícula e respostas

O login já está preparado. Para armazenar cursos escolhidos, respostas de formulários, progresso etc., crie tabelas no banco do Supabase e use Row Level Security (RLS).

Estrutura recomendada:

- `profiles`
  - `id` → UUID do usuário
  - `full_name`
  - `created_at`

- `matriculas`
  - `id`
  - `user_id`
  - `curso`
  - `status`
  - `created_at`

- `respostas`
  - `id`
  - `user_id`
  - `pergunta_id`
  - `resposta`
  - `created_at`

Isso permite que cada aluno tenha seus próprios dados.
