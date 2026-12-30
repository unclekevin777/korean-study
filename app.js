var currentAudio = null;
function speakWithSynth(text){
  try{
    if (!('speechSynthesis' in window)) return;
    var synth = window.speechSynthesis;
    if (synth.paused) synth.resume();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = 0.85;
    u.volume = 1;
    var voices = synth.getVoices();
    for (var i=0;i<voices.length;i++){
      if (voices[i].lang && voices[i].lang.toLowerCase().indexOf('ko')===0){ u.voice = voices[i]; break; }
    }
    if (synth.speaking || synth.pending) synth.cancel();
    setTimeout(function(){ synth.speak(u); }, 60);
  }catch(e){}
}
function hasKoreanVoice(){
  try{
    if (!('speechSynthesis' in window)) return false;
    var voices = window.speechSynthesis.getVoices();
    for (var i=0;i<voices.length;i++){
      if (voices[i].lang && voices[i].lang.toLowerCase().indexOf('ko')===0) return true;
    }
  }catch(e){}
  return false;
}
function sha1hex16(str){
  var utf8 = unescape(encodeURIComponent(str));
  var bytes = [];
  for (var i=0;i<utf8.length;i++) bytes.push(utf8.charCodeAt(i) & 0xff);
  var bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  // 64-bit length (high 32 bits zero for our short texts)
  bytes.push(0,0,0,0);
  bytes.push((bitLen>>>24)&0xff,(bitLen>>>16)&0xff,(bitLen>>>8)&0xff,bitLen&0xff);
  function rol(x,n){ return ((x<<n)|(x>>>(32-n)))|0; }
  var h0=0x67452301,h1=0xEFCDAB89,h2=0x98BADCFE,h3=0x10325476,h4=0xC3D2E1F0;
  var w=new Array(80);
  for (var b=0;b<bytes.length;b+=64){
    for (var t=0;t<16;t++) w[t]=(bytes[b+t*4]<<24)|(bytes[b+t*4+1]<<16)|(bytes[b+t*4+2]<<8)|bytes[b+t*4+3];
    for (var t=16;t<80;t++) w[t]=rol(w[t-3]^w[t-8]^w[t-14]^w[t-16],1);
    var a=h0,bb=h1,c=h2,d=h3,e=h4;
    for (var t=0;t<80;t++){
      var f,k;
      if (t<20){ f=(bb&c)|((~bb)&d); k=0x5A827999; }
      else if (t<40){ f=bb^c^d; k=0x6ED9EBA1; }
      else if (t<60){ f=(bb&c)|(bb&d)|(c&d); k=0x8F1BBCDC; }
      else { f=bb^c^d; k=0xCA62C1D6; }
      var tmp=(rol(a,5)+f+e+k+w[t])|0;
      e=d; d=c; c=rol(bb,30); bb=a; a=tmp;
    }
    h0=(h0+a)|0; h1=(h1+bb)|0; h2=(h2+c)|0; h3=(h3+d)|0; h4=(h4+e)|0;
  }
  function hex(x){ var s=(x>>>0).toString(16); while(s.length<8) s='0'+s; return s; }
  return (hex(h0)+hex(h1)).slice(0,16);
}
function speakFallback(text){
  // 退回邏輯：裝置內建韓語聲音優先，沒有韓語聲音的裝置退回線上 Google 語音
  if (hasKoreanVoice()){ speakWithSynth(text); return; }
  try{
    if (currentAudio){ currentAudio.pause(); currentAudio = null; }
    var url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ko&q=' + encodeURIComponent(text);
    var audio = new Audio(url);
    currentAudio = audio;
    var p = audio.play();
    if (p && p.catch){ p.catch(function(){ speakWithSynth(text); }); }
    audio.onerror = function(){ speakWithSynth(text); };
  }catch(e){
    speakWithSynth(text);
  }
}
var _kaShardPromises = {};
var _kaObjectUrls = {};
function loadKaShard(firstChar){
  if (_kaShardPromises[firstChar]) return _kaShardPromises[firstChar];
  _kaShardPromises[firstChar] = new Promise(function(resolve, reject){
    var s = document.createElement('script');
    s.src = 'audio-data/' + firstChar + '.js?v=11';
    s.onload = function(){ resolve(); };
    s.onerror = function(){ delete _kaShardPromises[firstChar]; reject(new Error('shard load failed')); };
    document.head.appendChild(s);
  });
  return _kaShardPromises[firstChar];
}
function playKaEntry(hash){
  var b64 = window.KA && window.KA[hash];
  if (!b64) return Promise.reject(new Error('entry missing'));
  if (!_kaObjectUrls[hash]){
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i=0;i<bin.length;i++) bytes[i] = bin.charCodeAt(i);
    _kaObjectUrls[hash] = URL.createObjectURL(new Blob([bytes], {type:'audio/mp4'}));
  }
  if (currentAudio){ currentAudio.pause(); }
  var audio = new Audio(_kaObjectUrls[hash]);
  currentAudio = audio;
  var p = audio.play();
  return (p && p.catch) ? p : Promise.resolve();
}
function speak(text){
  // 神經語音音檔以 base64 文字分片存放（audio-data/），所有使用者聽同一個好聲音；任何失敗才退回裝置/Google 語音
  var fellBack = false;
  function fallback(){ if (!fellBack){ fellBack = true; speakFallback(text); } }
  try{
    if ('speechSynthesis' in window && window.speechSynthesis.speaking) window.speechSynthesis.cancel();
    var hash = sha1hex16(text);
    if (window.KA && window.KA[hash]){
      playKaEntry(hash).catch(fallback);
    } else {
      loadKaShard(hash.charAt(0)).then(function(){
        return playKaEntry(hash);
      }).catch(fallback);
    }
  }catch(e){
    fallback();
  }
}
if ('speechSynthesis' in window){ window.speechSynthesis.getVoices(); }
function replayStroke(btn){
  var box = btn.parentElement;
  box.classList.remove('playing');
  void box.offsetWidth;
  box.classList.add('playing');
}
document.addEventListener('DOMContentLoaded', function(){
  var boxes = document.querySelectorAll('.stroke-box');
  boxes.forEach(function(b){ b.classList.add('playing'); });
});
// 播放狀態提示，方便確認按鈕有沒有反應
function showToast(msg){
  var t=document.getElementById('speak-toast');
  if(!t){t=document.createElement('div');t.id='speak-toast';t.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#333;color:#fff;padding:10px 18px;border-radius:999px;font-size:15px;z-index:9999;box-shadow:0 4px 16px rgba(0,0,0,.25)';document.body.appendChild(t);}
  t.textContent=msg;t.style.display='block';
  clearTimeout(t._h);t._h=setTimeout(function(){t.style.display='none';},2500);
}
var _origSpeak=speak;
speak=function(text){
  showToast('🔊 播放中：'+text);
  _origSpeak(text);
};
