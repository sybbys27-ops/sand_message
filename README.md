# sand_message
codex cloud에 메시지 전송

메시지 확인

## Chrome 전송기 · 실험 버전

Node.js 22 이상에서 npm ci 후 npm start 실행. http://127.0.0.1:3000 에 접속합니다.
Chrome에서 대상 계정으로 ChatGPT에 로그인하고 chrome://extensions 에서 개발자 모드를 켜세요.
압축해제된 확장 프로그램 로드로 extension 폴더를 선택하고 표시된 확장 ID를 웹 화면 하단에 입력하세요.
스레드 이름과 ID 또는 https://chatgpt.com/local/ 로 시작하는 챗 주소를 저장한 뒤 메시지를 작성합니다.
목록과 확장 ID는 해당 브라우저의 사이트 저장소에 보관됩니다. 삭제는 목록에서만 적용됩니다.

전송 시 Express가 메시지와 ID를 검증합니다. 서버는 본문을 저장하지 않습니다.
확장은 백그라운드 탭을 열어 전송 버튼을 한 번 누르고 사용자 메시지 표시를 확인합니다.
탭은 확인용으로 남습니다. 로그인 만료나 웹 화면 변경으로 실패할 수 있습니다.
결과 미확인 시 중복 전송을 피하려면 대상 챗을 확인하세요. 실제 클라우드 전송은 검증 전입니다.

## Vercel

GitHub 저장소를 Express 프로젝트로 가져오고 배포 보호를 설정하세요.
extension/manifest.json의 externally_connectable.matches에 실제 배포 주소(https://도메인/*)를,
extension/worker.js의 허용 출처에 같은 주소(https://도메인)를 지정하고 확장을 다시 로드하세요.
신뢰하는 단일 운영 도메인만 허용하세요. 해당 사이트에서 로그인된 계정으로 전송을 요청할 수 있습니다.
배포 주소가 달라지면 스레드 목록과 확장 ID를 다시 등록합니다.
