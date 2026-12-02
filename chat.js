(function () {
  'use strict';

  var log = document.getElementById('log');
  var form = document.getElementById('form');
  var input = document.getElementById('input');
  var resetBtn = document.getElementById('reset');
  var bot = new Eliza();

  function addMessage(text, who) {
    var row = document.createElement('div');
    row.className = 'msg msg-' + who;

    var label = document.createElement('span');
    label.className = 'msg-who';
    label.textContent = who === 'bot' ? 'eliza' : 'you';

    var body = document.createElement('p');
    body.className = 'msg-text';
    body.textContent = text;

    row.appendChild(label);
    row.appendChild(body);
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
    return row;
  }

  function botReply(text) {
    var typing = addMessage('...', 'bot');
    typing.classList.add('is-typing');
    var delay = 350 + Math.min(text.length * 12, 700);
    setTimeout(function () {
      log.removeChild(typing);
      addMessage(text, 'bot');
    }, delay);
  }

  function start() {
    log.innerHTML = '';
    bot = new Eliza();
    addMessage(bot.greeting(), 'bot');
    input.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) { return; }
    addMessage(text, 'user');
    input.value = '';
    botReply(bot.respond(text));
  });

  resetBtn.addEventListener('click', start);

  start();
})();
