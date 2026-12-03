# Globexx V3 — protótipo multipágina

1. Extraia o ZIP inteiro. Abra `index.html` ou execute `python3 -m http.server 8000` na pasta e acesse http://localhost:8000.
2. Para obter as mídias locais, execute `python3 extrair_midias.py` em uma máquina com internet. O script percorre as oito rotas, CSS e API pública do WordPress (se habilitada), baixa arquivos públicos e gera `relatorio-extracao.json`. Vídeos de terceiros descobertos são registrados como referências, não baixados automaticamente. O vídeo ferroviário explicitamente licenciado consta no inventário e será baixado se acessível.
3. O projeto tenta carregar a mídia local e, se ausente, a URL original. Nenhum arquivo de mídia binário foi recuperado no ambiente de criação devido a bloqueio de DNS/download. Para uso offline, é necessário completar a extração. Para obter todos os vídeos/imagens originais, fornecer backup de wp-content/uploads e referências de embeds. Mídias adicionais descobertas pelo extrator precisam ser integradas manualmente nas páginas.
4. O site é estático, sem dependências npm, e possui oito páginas em inglês. As traduções PT/ES da versão anterior não foram migradas nesta revisão. Nenhum formulário envia dados. O Valve Finder gera um pedido de conferência, não valida compatibilidade; é necessária a tabela oficial. O checklist do manual é somente uma revisão local da página, não certificação de execução.
5. A empresa deve revisar os direitos das fotografias, marcas e vídeos, os dados técnicos, os contatos, a política de privacidade e os textos antes de publicar. O vídeo de trem é ilustrativo, não uma filmagem da Globexx.

## Fontes
- https://www.globexxusa.com/ e as seis páginas fornecidas pelo usuário; referências de mídia em `media-inventory.json`.
- https://www.linkedin.com/company/globexxusa/
- Vídeo: *Freight Train passing by at Natchez, Louisiana*, Isma Monfort Vialcanet, CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Fonte: https://commons.wikimedia.org/wiki/File:Freight_Train_passing_by_at_Natchez,_Louisiana.webm. Exibição muda, em loop e recortada por CSS. Não implica endosso.

Não foi publicado nem alterado o site original.

## Atualização V3.1
O workflow GitHub Pages prepara o vídeo ferroviário localmente (MP4 H.264, WebM VP9 e poster) usando a fonte licenciada. Se falhar, o deploy não prossegue. Ative Settings → Pages → GitHub Actions. O vídeo não está incluído no ZIP por limitação de rede neste ambiente; execute `bash scripts/prepare-rail.sh` para preparar localmente. Todos os HTMLs têm noindex e identificação de demonstração não oficial. A extração de outras mídias segue opcional.
