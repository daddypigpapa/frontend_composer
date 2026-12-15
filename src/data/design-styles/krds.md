---
version: alpha
name: KRDS
description: 대한민국 정부 디자인 시스템(KRDS) 공식 디자인 토큰. 흰 바탕에 정부 파랑(#256ef4) 하나를 주 색으로 쓰고, 서체는 Pretendard GOV 하나로 통일한다. 모든 색은 W3C 웹 콘텐츠 접근성 지침 AA 이상을 기준으로 설계됐고, 고대비 모드 토큰을 함께 제공한다. 공공 누리집·행정 업무 화면용.
source: https://github.com/KRDS-uiux/krds-uiux (resources/css/token/krds_tokens.css, Mon, Dec 9, 2024, 10:32:10 AM GMT+9 생성본)

colors:
  primary: "#256ef4"
  primary-hover: "#0b50d0"
  primary-pressed: "#083891"
  secondary: "#063a74"
  text-bolder: "#131416"
  text-basic: "#1e2124"
  text-subtle: "#464c53"
  text-disabled: "#8a949e"
  text-primary: "#0b50d0"
  background-white: "#ffffff"
  background-gray-subtler: "#f4f5f6"
  background-inverse: "#1e2124"
  surface-primary-subtler: "#ecf2fe"
  border-gray-light: "#cdd1d5"
  border-gray: "#b1b8be"
  border-gray-dark: "#58616a"
  border-primary: "#256ef4"
  link-default: "#256ef4"
  link-hover: "#0b50d0"
  link-visited: "#5917b8"
  danger: "#bd2c0f"
  warning: "#8a5c00"
  success: "#267337"
  information: "#096ab3"
  point: "#ab2b36"

highContrast:
  text-basic: "#f4f5f6"
  background-white: "#000000"
  border-gray: "#464c53"
  primary: "#256ef4"
  link-default: "#86aff9"

typography:
  fontFamily: "'Pretendard GOV', 'Pretendard', -apple-system, 'Malgun Gothic', sans-serif"
  fontWeightRegular: 400
  fontWeightBold: 700
  sizes:
    display-large: { pc: "60px", mobile: "44px" }
    display-medium: { pc: "44px", mobile: "32px" }
    display-small: { pc: "36px", mobile: "28px" }
    heading-xlarge: { pc: "40px", mobile: "28px" }
    heading-large: { pc: "32px", mobile: "24px" }
    heading-medium: { pc: "24px", mobile: "22px" }
    heading-small: { pc: "19px", mobile: "19px" }
    heading-xsmall: { pc: "17px", mobile: "17px" }
    heading-xxsmall: { pc: "15px", mobile: "15px" }
    body-large: { pc: "19px", mobile: "19px" }
    body-medium: { pc: "17px", mobile: "17px" }
    body-small: { pc: "15px", mobile: "15px" }
    body-xsmall: { pc: "13px", mobile: "13px" }
    label-large: { pc: "19px", mobile: "19px" }
    label-medium: { pc: "17px", mobile: "17px" }
    label-small: { pc: "15px", mobile: "15px" }
    label-xsmall: { pc: "13px", mobile: "13px" }

rounded:
  xsmall1: "2px"
  small1: "4px"
  medium1: "6px"
  medium3: "8px"
  large1: "10px"
  xlarge1: "12px"
  max: "1000px"

spacing:
  gap-1: "2px"
  gap-2: "4px"
  gap-3: "8px"
  gap-4: "12px"
  gap-5: "16px"
  gap-6: "20px"
  gap-7: "24px"
  gap-8: "32px"
  gap-9: "40px"
  gap-10: "48px"
  gap-11: "64px"
  gap-12: "80px"
  layout-h2-h2: { pc: "80px", mobile: "40px" }
  layout-title-body: { pc: "20px", mobile: "12px" }
  card-padding: { pc: "32px", mobile: "24px" }
---

## Overview

KRDS는 행정안전부가 배포하는 범정부 UI/UX 디자인 시스템이다. 장애인·고령자·어린이·외국인 등 모든 사용자가 같은 노력으로 서비스를 쓰게 하는 것이 목표다. 이 문서의 값은 KRDS 공식 저장소의 토큰 파일에서 스크립트(scripts/sync-krds.mjs)로 그대로 읽었다. 화려한 장식보다 읽기 쉬움·예측 가능성·일관성을 우선한다.

## Colors

- 바탕은 흰색(#ffffff), 구역 구분은 연회색(#f4f5f6)을 쓴다.
- 주 색은 정부 파랑 #256ef4 하나다. 주요 버튼 채움·선택 상태·초점에만 쓰고, 넓은 면을 칠하지 않는다. 마우스를 올리면 #0b50d0, 누르면 #083891.
- 본문 글자 #1e2124, 제목 #131416, 보조 글자 #464c53. 비활성 글자(#8a949e)는 정보 전달에 쓰지 않는다.
- 링크 #256ef4(밑줄), 방문한 링크 #5917b8.
- 상태 색: 오류 #bd2c0f, 경고 #8a5c00, 성공 #267337, 정보 #096ab3. 상태는 색만으로 알리지 않고 아이콘·글자를 함께 쓴다.
- 테두리: 기본 #b1b8be, 연한 구분선 #cdd1d5, 입력창 #58616a, 선택 #256ef4.
- 구현 시 위 값을 CSS 변수(`--krds-light-color-*`)로 정의해 쓰고, 값을 코드 곳곳에 직접 적지 않는다.

## High Contrast Mode

- 헤더의 "고대비 보기"를 켜면 `--krds-high-contrast-color-*` 토큰으로 바꾼다: 글자 #f4f5f6, 바탕 #000000, 테두리 #464c53, 주 색 #256ef4, 링크 #86aff9.
- 운영체제 고대비(`forced-colors: active`)에서도 테두리·초점 표시가 사라지지 않게 한다.

## Typography

- 서체는 Pretendard GOV 하나. 굵기는 Regular(400)·Bold(700) 두 가지만 쓴다.
- 크기는 위 `typography.sizes`의 pc·mobile 값을 따른다(768px 미만이 mobile). 본문 기본은 body-medium(pc 17px).
- 줄 간격은 본문 150% 이상, 제목 130% 안팎. 문단 폭은 한 줄 40~60자 안쪽.
- 글자 크기 조절 기능으로 키워도 레이아웃이 깨지지 않게 rem 단위로 구현한다(KRDS 원본은 html 글자 크기 62.5%, 1rem = 10px 기준).

## Spacing and Shapes

- 간격은 `spacing.gap-1`~`gap-12` 단계만 쓴다. 제목과 본문 사이 20px, 큰 구역(h2) 사이 80px.
- 모서리: 입력창·버튼 6px~8px, 카드 10px, 알약형 칩 1000px. 모서리를 과하게 둥글리지 않는다.
- 그림자는 쓰지 않거나 아주 옅게 쓴다. 구분은 테두리와 바탕색 차이로 한다.

## Components

- KRDS 컴포넌트 목록: 공식 누리집 표시(Masthead), 본문 바로가기(Skip link), 헤더, 메인 메뉴, 브레드크럼, 사이드 메뉴, 탭, 아코디언, 모달, 드롭다운, 툴팁, 캐러셀, 입력·셀렉트·체크·스위치, 페이지네이션, 표, 배지·태그, 스피너, 단계 표시기, 긴급 공지, 글자 크기 조절(Resize), 언어 전환, 푸터, 기관 식별자(Identifier).
- 버튼: 주 버튼은 파랑 채움+흰 글자, 보조 버튼은 연파랑 채움+파랑 테두리, 3차 버튼은 흰 바탕+회색 테두리. 높이는 최소 32px.
- 입력창: 라벨을 위에 두고, 테두리 #58616a, 오류 시 빨강 테두리와 오류 문구를 함께 표시.
- 초점 표시: 모든 조작 요소에 2px 이상 뚜렷한 초점 테두리.

## Do's and Don'ts

- Do: 공식 전자정부 누리집 표시 배너와 본문 바로가기를 맨 위에 둔다.
- Do: 같은 기능은 모든 화면에서 같은 위치·같은 모양으로 둔다.
- Do: 개인정보처리방침은 푸터에서 다른 링크보다 눈에 띄게 표시한다.
- Don't: 그라데이션·네온·유리 질감 같은 장식을 주 시각 요소로 쓰지 않는다.
- Don't: 자동으로 움직이는 콘텐츠를 정지 수단 없이 두지 않는다.
- Don't: KRDS 토큰에 없는 임의 색을 새로 만들지 않는다.

## Known Gaps

- 이 문서는 KRDS 토큰과 원칙 요약이다. 컴포넌트 마크업 세부는 KRDS HTML 키트(https://github.com/KRDS-uiux/krds-uiux)와 KRDS 누리집(krds.go.kr)을 따른다.
- KRDS만 적용한다고 웹 접근성 준수가 보장되지 않는다. 지침은 계속 바뀌므로 최신 기준을 확인한다.
