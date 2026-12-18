# [상세 개발 기획서] DropWallet Japan

> **Project Code:** `dropwallet-japan`  
> **Ecosystem:** Japan Quest Hub (Pick-N-Go Tokyo · GrantDeck Japan · DropWallet Japan 공용 Supabase DB 공유)  
> **Reference DNA:** Weekend Quest (촉각적 모션 UX · 게이미피케이션) + Pick-N-Go (PostGIS 10km 공간 검색 · 하이브리드 맵)  
> **Target Audience:** 일본 여행 계획·체류 중인 한국인, 일본 거주 2030 트렌드세터, 한정판·캐릭터 굿즈 컬렉터

---

## 1. 프로젝트 비전 및 핵심 가치

* **기획 배경:** 일본은 전 세계에서 기간 한정 팝업스토어(`期間限定ポップアップ`), 캐릭터 콜라보(치이카와·산리오·포켓몬), 편의점 한정 신상, 스니커즈 래플이 가장 활발한 시장입니다. 하지만 한국인 입장에서는 ① 일본어 기사·공식 공지 분산, ② 복잡한 입장 규칙(`事前抽選` 사전추첨 · `整理券` 현장정리권 · `先着順` 선착순), ③ 현장 품절 여부를 몰라 헛걸음하는 문제가 잦습니다.
* **핵심 가치:** 일본의 실시간 드롭·팝업 소식을 **1~3시간 주기 고빈도 봇과 유저 현장 제보**로 추적하고, **Weekend Quest의 메탈릭 카드 지갑·럭키 드롭 가챠·틴더 스와이프·티켓 찢기 모션**과 **Pick-N-Go의 반경 10km 하이브리드 동선 플래너**를 결합한 중독성 높은 드롭 헌팅 PWA를 구현합니다.
* **공용 DB 허브 전략:** `Pick-N-Go Tokyo` 및 `GrantDeck Japan`과 **단일 Supabase 프로젝트**를 공유하여 통합 로그인(SSO), XP·배지 연동, PR TIMES/시설 데이터의 원소스 멀티유즈(1회 수집 → 다중 앱 분배)를 달성합니다.

---

## 2. 전역 개발 원칙 (Non-Negotiable Standards)

1. **100% 영문 코드베이스:** 모든 코드, 파일명, 폴더명, 변수명, DB 테이블·컬럼명, 주석은 영어(English)로만 작성합니다. (비영문 초안은 `src/legacy_non_english/`에 격리)
2. **3개 국어 즉시 전환 (i18n) 및 순환 순서:**
   * `src/i18n/ja.json` (**일본어, Default**), `en.json` (영어), `ko.json` (한국어) 키 구조를 100% 동일하게 유지합니다.
   * 상단 HUD 및 플로팅 메뉴의 언어 토글 순환 순서는 반드시 **`Ja (日) → En (EN) → Ko (한) → Ja (日)`** 순서로 동작하며, Zustand를 통해 새로고침 없이 0ms 즉시 전환됩니다.
3. **3개 화면 완전 분리 아키텍처:** 공통 비즈니스 로직(`src/hooks/`, `src/lib/`) 위에 3개의 독립된 레이아웃 컴포넌트를 올립니다.
   * `src/layouts/mobile_portrait/` (Default, `390×780`)
   * `src/layouts/mobile_landscape/` (좌측 40% 카드/지도 프리뷰 / 우측 60% 드롭 덱 분할, `760×450`)
   * `src/layouts/desktop/` (좌측 고정 사이드바 + 우측 3열 Revolut 그리드, `1160×760`)
4. **Zero-Cost 인프라:** GitHub Actions 고빈도 경량 크론(ETag HTTP 304) + Supabase Free Tier + OpenStreetMap & Google Maps URL 하이브리드 + Pexels API + Vercel 배포.

---

## 3. 디자인 시스템 & Weekend Quest 모션 DNA 이식

### 3.1 컬러 시스템 (Headspace Warm Light × Revolut Limited Edition)
* **캔버스 & 서피스:** Main Canvas `#FAF7F2`, Sunlit Glow `#FFF3E0`, Lavender Mist `#F3F0FF`, Pure Surface `#FFFFFF` (`box-shadow: 0 10px 28px rgba(30,41,59,0.07)`), Primary Ink `#1E293B`, Muted Ink `#64748B`.
* **7개 Revolut 스타일 드롭 지갑 카드 그라데이션:**
  | 카드 번호 | 카테고리 | 그라데이션 (`From → To`) | 주요 수록 콘텐츠 |
  | :---: | :--- | :--- | :--- |
  | `01` | **오늘의 럭키 드롭 (Gacha)** | `#FF7A2F` → `#FF5E6C` | 지금 바로 참여 가능한 팝업·한정판 1건 룰렛 추첨 |
  | `02` | **도쿄 팝업스토어** | `#2EC4B6` → `#1FA2A6` | 시부야·하라주쿠·신주쿠·긴자 기간 한정 팝업 |
  | `03` | **캐릭터·애니 콜라보** | `#FF5E8E` → `#FF8A65` | 산리오, 치이카와, 포켓몬, 지브리, 주술회전 등 |
  | `04` | **스니커즈·스트리트웨어** | `#8B6DF6` → `#6366F1` | 한정판 발매, 래플(`抽選`), 스트리트 브랜드 드롭 |
  | `05` | **편의점·F&B 한정 신상** | `#FFB703` → `#FB8500` | 세븐일레븐·로손·패밀리마트·스타벅스 재팬 시즌 메뉴 |
  | `06` | **뷰티·잡화 리미티드** | `#3B9EFF` → `#2563EB` | 로프트(LoFt), 도큐핸즈, 백화점 한정 코스메틱·문구 |
  | `07` | **무료 전시·체험 스팟** | `#C68B59` → `#8D5B4C` | 입장 무료·예약 불필요 체험형 브랜드 전시 |

### 3.2 5대 시그니처 애니메이션 + 현장 헌팅 재미 요소
1. **럭키 드롭 가챠 룰렛 (Lucky Drop Gacha — S01):**
   * `01` 카드 탭 시 메탈릭 광택(`light sheen`) 카드들이 고속 회전 후 감속 곡선(`delay = 45 + progress^3 * 260`)을 그리며 정지, `Spring(stiffness: 420, damping: 22)` 바운스와 스파클로 오늘의 공략 타겟 발표.
2. **지름신·이동 에너지 배터리 다이얼 (Hype Energy Dial — S03):**
   * `10%`(편의점 소확행·무료 전시) ~ `100%`(새벽 오픈런·고가 한정판·멀티 팝업 투어) 다이얼 조절 시 SVG 액체 파도(`animate-liquid-wave`)와 캐릭터 표정이 실시간 모핑.
3. **한 손 드롭 스와이프 매칭 (Swipe Match — S05):**
   * 좌측 스와이프 **`PASS`**, 우측 스와이프 **`COP / WANT (찜하기)`** 스탬프 투명도 보간.
   * 카드 전면에 **입장 규칙 배지(`사전추첨`/`선착순`/`현장정리권`/`자유입장`)**, **실시간 재고 뱃지(`진행중`/`마감임박`/`품절`)**, **도쿄 지역 및 거리(`1.2km`)** 표시.
4. **헌팅 성공 티켓 찢기 & 고무 도장 (Tear-to-Start — S06):**
   * 팝업 방문 또는 한정판 구매 성공 후 하단 티켓을 `92%` 이상 드래그해 찢으면 **`MISSION CLEARED` 고무 도장(`Rubber Stamp Slam`)** + Confetti + `+150 XP` 카운트업과 함께 컬렉터 여권(Collector Passport)에 도장 영구 보관.
5. **유저 크라우드소싱 품절 제보 (+20 XP) & 이스터에그 리워드 박스:**
   * 상세 카드의 **[품절/정리권 마감 제보 (+20 XP)]** 버튼 클릭 시 즉시 XP를 지급하며, 동일 드롭에 3건 이상 제보가 모이면 DB 트리거(`trg_drop_soldout_report`)가 자동으로 상태를 `sold_out`으로 전환.
   * 숨겨진 업적(지갑 3회 재정렬 → `컬렉션 큐레이터`, 플로팅 버튼 5연속 탭 → `오픈런 헌터`, 첫 가챠 → `럭키 드로퍼`, 첫 티켓 찢기 → `도쿄 트렌드세터`) 달성 시 **선물 상자 언박싱(Reward Box Spring Unbox)** 팝업 발동.

---

## 4. 화면별 상세 사용자 흐름 (User Flow: S01 ~ S06 + 하이브리드 맵)

```text
[S01 로비: 7장 Revolut 메탈릭 카드 지갑 + Edge-Snapping 플로팅 메뉴]
   ├── (01) 오늘의 럭키 드롭 가챠 ──▶ 룰렛 회전 & 당첨 ──┐
   └── (02)~(07) 카테고리 카드 클릭 ────────────────────┼──▶ (미로그인 시) [S02 게스트 로그인 & 3D 헌터 성향 플립]
                                                        ▼
                                       [S03 지름신 에너지 리퀴드 다이얼 & 일정/도쿄 지역 선택]
                                                        │
                                                        ▼
                                       [S04 Warm Shimmer AI 드롭 큐레이션 로딩]
                                                        │
                                                        ▼
                                  [S05 틴더 스와이프 매칭 (입장규칙·재고상태·거리)]
                                                        │ (카드 탭 / 찜 포켓에서 루트 짜기)
                                                        ▼
                       [S06 패럴랙스 보고서 + 반경 10km 하이브리드 맵 + AI 동선(후보 1~5) + 티켓 찢기]
```

* **S02 3D 헌터 성향 플립 카드 (4장):** CSS `preserve-3d` / `rotateY(180deg)`로 탭하여 쇼핑·탐방 스타일 설정 → `app_users.profile_traits` 저장.
  1. `오프라인 팝업 (現地)` ↔ `온라인 / 직구 (オンライン)`
  2. `오픈런 · 대기 OK` ↔ `사전예약 · 여유 입장`
  3. `소품 · 가성비 위주` ↔ `프리미엄 · 콜렉터블`
  4. `도쿄 23구 중심` ↔ `도쿄 시부(교외) 포함`
* **S06 Pick-N-Go 하이브리드 지도 & 다중 루트(후보 1~5) 통합:**
  * 오프라인 팝업은 무료 OpenStreetMap 위에 반경 10km 원형 영역과 마커를 표시하고, 길찾기 클릭 시 무료 Google Maps 공식 URL 스킴(`https://www.google.com/maps/dir/?api=1...`)으로 연결.
  * 찜 포켓에 담은 팝업들을 대상으로 `[Let's Go]` 버튼 클릭 시 Gemini 2.5 Flash가 오픈 시각과 이동 시간을 고려한 최적 팝업 투어 동선(후보 1~5)을 생성.

---

## 5. 일본 실시간 드롭·팝업 수집 파이프라인 (`drop-bot/`)

### 5.1 검증된 일본 트렌드·유통 데이터 소스 (`crawl_sources`)
1. **PR TIMES 공식 RSS (`target_apps: ['pickngo', 'dropwallet']`):** `ポップアップ`, `期間限定`, `数量限定`, `コラボ` 키워드 필터링으로 기업·브랜드 공식 팝업 보도자료 즉각 포착.
2. **Fashion Press & FASHIONSNAP RSS:** 일본 패션·뷰티·카페 팝업 및 한정 컬렉션의 가장 빠르고 정확한 미디어 소스.
3. **Hypebeast JP & 주요 백화점/쇼핑몰(이세탄·파르코·시부야109·로프트) JSON-LD:** 스니커즈·스트리트 드롭 및 백화점 팝업 일정 구조화 추출.

### 5.2 고빈도 수집 및 실시간 품절 감시 모듈
* **`hot_crawler.py` (GitHub Actions 1~3시간 주기, `cron: '0 */2 * * *'`):**
  * 모든 HTTP 요청에 저장된 `etag`와 `last_modified`를 헤더(`If-None-Match`, `If-Modified-Since`)로 전송.
  * 서버가 `304 Not Modified`를 반환하면 파싱과 Gemini 호출을 즉시 스킵하여 GitHub Actions 무료 실행 시간과 AI API 비용을 80% 이상 절감.
* **`entry_rule_classifier.py`:** Gemini 2.5 Flash Structured Outputs로 일본어 공고문에서 `entry_method`(`raffle`, `fcfs`, `numbered_ticket`, `reservation`, `walk_in`)와 JST 분 단위 오픈 시각(`release_at`)을 추출하고, 오프라인 장소는 일본 국토지리원(GSI) 무료 API로 위·경도 변환.
* **`stock_poller.py`:** 오픈 당일 및 진행 중인 드롭 URL만 선별해 1~2시간마다 경량 체크. 본문에 `完売`, `売り切れ`, `在庫切れ`, `予約終了`, `整理券配布終了` 키워드 등장 시 `drops.stock_status`를 즉시 `sold_out`으로 갱신.

---

## 6. 공용 Supabase DB 연동 구조 (`Japan Quest Hub`)

공용 Supabase 허브의 테이블과 공간 함수를 그대로 공유합니다.
* **공용 테이블:** `app_users`(통합 SSO, `xp_total`, `level`, `badges`, `profile_traits`), `tokyo_areas`(도쿄 49개 구·시 PostGIS), `crawl_sources`(`target_apps`에 `'dropwallet'` 포함), `crawl_logs`.
* **전용 테이블 & 트리거:** `drops`(드롭·팝업 마스터), `drop_user_reports` + `trg_drop_soldout_report`(3건 이상 품절 제보 시 자동 `sold_out` 전환 트리거), `user_drop_passports`(찢어진 티켓·컬렉터 도장).
* **공용/공간 RPC:** `get_drops_within_radius()`(선택 지역 반경 10km 내 활성 팝업 조회) 및 `award_user_xp()`(티켓 찢기 `+150 XP`, 품절 제보 `+20 XP` 원자적 지급), `pg_cron` 자동 상태 전환(`upcoming → live → ended`) 및 종료 3일 후 자동 파기.

---

## 7. 단계별 개발 로드맵 (Cursor 실행 기준)

* **Phase 1 (고빈도 파이프라인):** `crawl_sources`에 일본 트렌드·팝업 소스 등록 → `hot_crawler.py`(ETag 304) 및 `stock_poller.py` 구현 → GSI 무료 지오코딩 및 PostGIS 반경 10km 검색 검증.
* **Phase 2 (로비 & 게이밍 코어):** Next.js + Serwist PWA 세팅 → 3개 레이아웃 분리(`mobile_portrait`, `mobile_landscape`, `desktop`) → `Ja → En → Ko → Ja` 언어 토글, 7장 메탈릭 카드 지갑(광택 sheen), Edge-Snapping 플로팅 메뉴, 럭키 드롭 가챠, 3D 헌터 플립 카드 구현.
* **Phase 3 (매칭 & 하이브리드 동선):** 지름신 에너지 리퀴드 다이얼(S03) → 틴더 스와이프 매칭(S05) → Pexels 패럴랙스 보고서 + OSM/Google Maps 하이브리드 동선(후보 1~5) + 티켓 찢기 + 품절 제보 트리거 연동(S06).
* **Phase 4 (이스터에그 & 배포):** 4종 이스터에그 리워드 박스, `Collector Passport`, `Animation Lab` 완성 → `check:i18n` 및 Playwright 3개 뷰포트 QA → Vercel 프로덕션 배포 및 공용 Supabase OAuth Redirect URL 연결.