function pickKoreanVoice(){
  var voices = window.speechSynthesis.getVoices();
  for (var i=0;i<voices.length;i++){
    if (voices[i].lang && voices[i].lang.toLowerCase().indexOf('ko')===0){ return voices[i]; }
  }
  return null;
}
function speak(text){
  try{
    if (!('speechSynthesis' in window)) return;
    var synth = window.speechSynthesis;
    if (synth.paused) synth.resume();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = 0.85;
    u.volume = 1;
    var v = pickKoreanVoice();
    if (v) u.voice = v;
    if (synth.speaking || synth.pending) synth.cancel();
    // iOS Safari 有時 cancel 後立刻 speak 會被吃掉，稍微延遲再唸
    setTimeout(function(){ synth.speak(u); }, 60);
  }catch(e){}
}
if ('speechSynthesis' in window){
  window.speechSynthesis.getVoices();
  if (typeof window.speechSynthesis.addEventListener === 'function'){
    window.speechSynthesis.addEventListener('voiceschanged', function(){ window.speechSynthesis.getVoices(); });
  }
}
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
