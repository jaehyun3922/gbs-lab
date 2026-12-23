'use strict';
// 접속자끼리 이어 주는 중개 서버 설정. 비워 두면 PeerJS 공개 서버를 쓴다.
// 사내 서버를 쓸 때 예: window.RACE_NET={host:'10.0.0.5',port:9000,path:'/',secure:true,config:{iceServers:[]}};
// https 페이지에서는 secure:true(인증서 필요)만 연결된다.
window.RACE_NET={};
