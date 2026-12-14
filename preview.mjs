// 짓다와 분리된 로컬 미리보기. 실제 학급 파일과 포트를 공유하지 않는다.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
process.env.CHOROKI_CLASS_STORE = fileURLToPath(new URL('./.private-data/preview/classes.json',import.meta.url));
process.env.CHOROKI_PUSH_STORE = fileURLToPath(new URL('./.private-data/preview/push-vapid.json',import.meta.url));
const { server } = await import('./server.mjs');
const port = Number(process.env.CHOROKI_PREVIEW_PORT || 4173);
server.once('error', error => {
  console.error(error.code === 'EADDRINUSE' ?
    '미리보기 포트가 사용 중입니다. 기존 창을 확인하거나 CHOROKI_PREVIEW_PORT를 바꿔 주세요.' :
    '미리보기를 시작하지 못했습니다. 포트 설정을 확인해 주세요.');
  process.exitCode = 1;
});
server.listen(port,'127.0.0.1',()=>{
  const url = 'http://127.0.0.1:' + server.address().port + '/?today=3&demo=split';
  console.log('초록이 수업 시연  ' + url);
  if (process.platform === 'win32' && process.argv.includes('--open')) {
    const browser = spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{stdio:'ignore',windowsHide:true});
    browser.on('error',()=>console.log('위 주소를 브라우저에서 열어 주세요.'));
    browser.unref();
  }
  console.log('시연용 예시에서 학생을 선택하고 시연 시작을 누르세요.');
  console.log('화면 파일을 고친 뒤 새로고침하세요. 서버를 끝내려면 Ctrl+C를 누르세요.');
});
