[배프와 함께갈지도 1차 배포용 - 설치형(PWA)]

■ 구성
index.html / app.js / data.js : 앱 본체 (여행지·방송 정보는 data.js에 들어 있음)
manifest.webmanifest, sw.js, icon-*.png : 홈 화면 설치·오프라인 실행용
leaflet/ : 오픈소스 지도 라이브러리(포함됨)

■ 배포 방법 (서버 운영 불필요, 정적 파일 올리기만 하면 됨)
1. 이 폴더 전체를 GitHub Pages / Netlify / Cloudflare Pages 등 정적 호스팅에 올립니다. (https 주소 필요)
2. 사용자는 그 주소에 접속해 '홈 화면에 추가' 또는 '앱 설치'를 누르면 앱처럼 설치됩니다.
   - 안드로이드(크롬): 메뉴(⋮) → 홈 화면에 추가 / 앱 설치
   - 아이폰(사파리): 공유 → 홈 화면에 추가

■ 콘텐츠 업데이트
새 회차는 data.js의 항목만 추가·수정해서 다시 올리면 됩니다. (sw.js 맨 위 V = 'baep-v3' 값을 한 단계씩 올려야(v3→v4...) 기존 사용자에게 갱신됩니다)

■ 참고
- 지도 타일은 인터넷이 필요합니다. (앱 화면·여행지 정보는 한 번 열어두면 오프라인에서도 열림)
- 지도 핀은 대략적인 위치입니다. 정확한 좌표로 교체하려면 data.js의 lat/lng를 수정하세요.

■ Netlify 하단 'Powered by Netlify' 배지 끄기
Netlify 사이트 설정 → Project configuration → General → 'Powered by Netlify badge'를 끄고 저장하세요. (재배포 불필요, 요금제에 따라 설정이 제한될 수 있음)
