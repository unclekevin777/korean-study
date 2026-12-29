
function speak(text){
  try{
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = 0.85;
    var voices = window.speechSynthesis.getVoices();
    for (var i=0;i<voices.length;i++){
      if (voices[i].lang && voices[i].lang.toLowerCase().indexOf('ko')===0){ u.voice = voices[i]; break; }
    }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }catch(e){}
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
