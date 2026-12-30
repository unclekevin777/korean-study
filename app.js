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
function speak(text){
  // Kevin 2026-12-30 試聽後選 B：優先用裝置內建韓語聲音（口齒較清楚），沒有韓語聲音的裝置退回線上 Google 語音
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
