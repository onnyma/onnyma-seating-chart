# onnyma-seating-chart

[자리 배치도 열기](https://seating-chart-mobile.onnyma.chatgpt.site)

4행 10열의 빈 좌석으로 시작합니다. 통로와 좌석을 편집한 뒤 랜덤, 번호순, 이름순 또는 팀별로 자리를 배치할 수 있습니다.

## 로컬 실행

저장소 루트에서 `python3 -m http.server 8000 --bind 127.0.0.1`을 실행하고 [localhost](http://127.0.0.1:8000/)를 엽니다. 별도 빌드는 필요 없습니다.

## 개인정보 보호

- 실제 명단, 저장 기록, 내보낸 파일, 인증 정보는 저장소 밖에 보관하세요. 테스트에는 가상 데이터를 사용하세요.
- 이 저장소는 일반용 파일만 허용합니다. 새 프로젝트 파일은 검토 후 .gitignore와 .githooks/pre-commit 양쪽에 추가하세요.
- 복제한 뒤 `git config --local core.hooksPath .githooks`로 커밋 전 검사를 켜세요. Python 3가 필요합니다.
- 검사는 일부 패턴만 탐지합니다. 커밋 전 `git diff --cached`로 변경 내용을 검토하세요. GitHub 웹에서 직접 편집하면 로컬 훅이 실행되지 않습니다.

## 유지보수

정적 파일을 변경할 때 sw.js의 캐시 버전을 갱신하세요. 글꼴과 엑셀 모듈을 교체할 때는 파일명과 참조도 함께 변경하세요. 사용한 오픈소스 및 폰트 라이선스는 index.html에 포함되어 있습니다.
