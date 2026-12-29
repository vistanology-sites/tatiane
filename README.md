# Tatiane Patrício — Fonoaudióloga (Vistanology)

Site multipágina estático, sem build em runtime. Gerado por `build/build.py`.

## Rodar local

```bash
cd site
python -m http.server 8080
# http://localhost:8080
```

## Editar conteúdo

O conteúdo clínico fica em build/data.py. Os textos de layout e navegação ficam em build/build.py. Depois de editar:

```bash
cd build && python3 build.py
```

Gera as 19 páginas + `sitemap.xml` + `robots.txt` em `site/`.

## Publicar

- **Netlify / Vercel / Cloudflare Pages:** arrastar a pasta `site/`.
- **GitHub Pages:** subir `site/` na branch `main`, ativar Pages.
- Trocar `SITE["domain"]` em `build/data.py` pelo domínio real e rebuildar.

## Estrutura

```
build/            gerador (data.py = conteúdo, art.py = ícones, build.py = layout)
site/             19 páginas + assets
├── index.html            home
├── sobre.html
├── especialidades.html   hub
├── disfagia.html … paralisia-facial.html   (7 páginas)
├── laboratorio-caa.html  prancha funcional
├── conteudos.html + 3 artigos
├── duvidas.html  contato.html  espaco-terapeutico.html  privacidade.html
├── styles.css  editorial.css  main.js
└── assets/img/   retrato, avatar, imagens editoriais, imagens de compartilhamento e ícones
RELATORIO.md      testes executados e pendências
```

## Pendências antes da publicação

1. Revisão clínica dos textos. O aviso de prévia pode ser habilitado no arquivo build/data.py.
2. Autorização de uso do retrato da Tatiane no site e no compartilhamento.
3. Endereço completo, horários, modalidade online.
4. Formação/cursos para a página Sobre.
5. Domínio real.

## Mídias não publicadas

Fotos e vídeos com paciente identificável, capturas de conversa e áudio privado — fora do site. Detalhes em `RELATORIO.md`.
