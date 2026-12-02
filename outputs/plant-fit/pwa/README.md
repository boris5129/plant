# 폰에 설치하는 웹 버전 (PWA)

PLANT FIT은 GitHub Pages에서 `https://boris5129.github.io/plant/` 주소로 열립니다.
폰 브라우저에서 "홈 화면에 추가"를 하면 앱처럼 아이콘으로 실행되고, 한 번 연 뒤에는 인터넷이 없어도 열립니다.
기록은 서버가 아니라 각 기기(브라우저)에 저장됩니다.

## 구성

- `manifest.webmanifest`: 앱 이름, 색, 아이콘
- `sw.js`: 오프라인용 서비스 워커 (페이지는 네트워크 우선, 끊기면 저장본 사용)
- `icon.svg`와 PNG 아이콘들
- `../build-site.mjs`: `../PlantFit.html`에 위 내용을 붙여 저장소 루트의 `site/` 폴더를 만듭니다.

PC에서 더블클릭으로 여는 `PlantFit.html`은 바뀌지 않습니다. 웹용 태그는 `site/index.html`에만 들어갑니다.

## 배포

`main`에 push하면 `.github/workflows/pages.yml`이 `build-html.mjs`와 `build-site.mjs`를 차례로 실행하고 `site/`를 GitHub Pages에 올립니다.
직접 확인하려면:

```
node outputs/plant-fit/build-html.mjs
node outputs/plant-fit/build-site.mjs
```

아이콘을 바꾸려면 `icon.svg`를 고친 뒤 같은 모양으로 PNG(192, 512, 마스커블 512, apple-touch 180)를 다시 만들어 주세요.
