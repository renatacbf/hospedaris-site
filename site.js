(function(){
  // CONFIGURAÇÃO
  // Cada pedido vira uma resposta no formulário "Pedidos do site", na conta contato@hospedaris.com.br.
  var FORMULARIO='https://docs.google.com/forms/d/e/1FAIpQLSeBvOalUo3yj56nFM0CMeFTiKkIZ7tK8VgH4NnLOyWjMTeLxw/formResponse';
  var CAMPOS={nome:1931340515,tel:430015408,cidade:233277962,bairro:1731211365,situ:1073781865,pacote:258662840,mail:398654704,msg:377999156,origem:586430671,consent:1648533780};
  var WHATSAPP='';   // WhatsApp corporativo só com números, com DDI e DDD. Ex.: 5547999999999
  // Fotos reais, até 3, em pé (4:5). Ex.: ['fotos/itapema.jpg','Vista da Meia Praia ao amanhecer','Meia Praia, Itapema']
  // Ordem: arquivo, descrição para leitor de tela, legenda. Vazio: a área de fotos não aparece no site.
  var FOTOS=[
    ['fotos/itapema.jpg','Praia de Itapema ao entardecer, com os prédios da orla refletidos na areia molhada','Praia em Itapema. Foto: Leandro Bezerra, Pexels.'],
    ['fotos/quarto.jpg','Cama com lençóis e toalhas brancas em um quarto claro','Enxoval branco. Imagem ilustrativa: Max Vakhtbovych, Pexels.'],
    ['fotos/preparo.jpg','Mãos ajeitando um travesseiro branco na cama','Preparo do quarto. Imagem ilustrativa: cottonbro studio, Pexels.']
  ];
  // Fora do domínio oficial (prévia ou teste local), nenhum pedido é enviado.
  var PREVIA=!/(^|\.)hospedaris\.com\.br$/.test(location.hostname);

  var $=function(i){return document.getElementById(i)};
  var todos=function(s,fn){Array.prototype.forEach.call(document.querySelectorAll(s),fn)};
  function track(ev,d){try{(window.dataLayer=window.dataLayer||[]).push(Object.assign({event:ev},d||{}))}catch(e){}}

  // Um dia de gestão: a régua move a luz da cena e o texto
  var DIA=[
    ['08h','Preço','A diária é revista conforme a procura da região e da data.'],
    ['11h','Check-out','O hóspede sai, e a equipe confere o imóvel.'],
    ['13h','Limpeza','Limpeza, lavanderia e cama feita com enxoval branco, em padrão hoteleiro.'],
    ['17h','Check-in','Presencial ou remoto, conforme o imóvel e a sua preferência. O hóspede chega e encontra tudo pronto.'],
    ['20h','Suporte','O hóspede tira dúvidas com a nossa equipe, e você não precisa atender.']
  ];
  var hora=$('hora'),boia=$('boia'),atual=-1,auto=0;
  var altura=function(x){return 37-24*Math.sin((x-10)/80*Math.PI*2-1.1)}; // x em % da largura
  function trilha(a,b){var p='';for(var x=a;x<b;x+=1)p+=(p?'L':'M')+x+' '+altura(x).toFixed(2);return p+(p?'L':'M')+b+' '+altura(b).toFixed(2)}
  $('curva').setAttribute('d',trilha(0,100));
  DIA.forEach(function(d,i){
    var b=document.createElement('button');b.type='button';
    var h=document.createElement('b');h.textContent=d[0];var n=document.createElement('span');n.textContent=d[1];b.appendChild(h);b.appendChild(n);
    b.addEventListener('click',function(){desliza(i,700)});$('horas').appendChild(b);
  });
  function mostra(h,ja){
    var x=10+h*20,i=Math.round(h);
    hora.value=h;boia.style.left=x+'%';boia.style.top=altura(x)+'px';
    $('feito').setAttribute('d',trilha(0,x));
    window.cena&&window.cena.hora(h,ja);
    if(i===atual)return;atual=i;
    $('diz-t').textContent=DIA[i][1];$('diz-p').textContent=DIA[i][2];
    hora.setAttribute('aria-valuetext',DIA[i][0]+', '+DIA[i][1]);
    todos('#horas button',function(b,k){b.setAttribute('aria-pressed',k===i)});
  }
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function desliza(fim,ms){
    cancelAnimationFrame(auto);var ini=+hora.value,t0=0;
    if(quieto){mostra(fim,true);return}
    auto=requestAnimationFrame(function passo(t){t0=t0||t;var k=Math.min((t-t0)/ms,1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      mostra(ini+(fim-ini)*e);if(k<1)auto=requestAnimationFrame(passo)});
  }
  hora.addEventListener('input',function(){cancelAnimationFrame(auto);mostra(+hora.value)});
  hora.addEventListener('keydown',function(e){
    var p={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!p)return;
    e.preventDefault();desliza(Math.max(0,Math.min(4,Math.round(+hora.value)+p)),500)});
  if(quieto)mostra(3,true);else{mostra(0,true);setTimeout(function(){if(+hora.value===0)desliza(3,5200)},900)}

  // Quarto e serviços adicionais: desenho e lista andam juntos
  function acende(x){todos('#pinos circle',function(c){c.classList.toggle('on',c.getAttribute('data-x')===x)})}
  var lista=document.querySelectorAll('#extras details');
  Array.prototype.forEach.call(lista,function(d){d.addEventListener('toggle',function(){
    if(d.open){Array.prototype.forEach.call(lista,function(o){if(o!==d)o.open=false});acende(d.getAttribute('data-x'))}
    else if(!document.querySelector('#extras details[open]'))acende('');
  })});
  todos('#quarto [data-x]',function(g){g.addEventListener('click',function(){document.querySelector('#extras details[data-x="'+g.getAttribute('data-x')+'"]').open=true})});
  acende('enxoval');

  // Fotos: na prévia, sem arquivos, mostra os lugares reservados
  (function(){
    var vagas=[['Itapema ou Porto Belo','Praia, orla ou bairro'],['Enxoval e quarto pronto','Cama feita, toalhas, detalhes'],['Equipe em ação','Mãos preparando o imóvel, sem mostrar rosto']];
    if(!FOTOS.length&&!PREVIA)return;
    (FOTOS.length?FOTOS:vagas).slice(0,3).forEach(function(x){
      var fig=document.createElement('figure'),d=document.createElement('div'),c=document.createElement('figcaption');
      if(FOTOS.length){var i=document.createElement('img');i.src=x[0];i.alt=x[1];i.loading='lazy';d.appendChild(i);c.textContent=x[2]}
      else{d.className='vaga';var b=document.createElement('b');b.textContent=x[0];d.appendChild(b);c.textContent=x[1]+'. Lugar reservado: só aparece nesta prévia.'}
      fig.appendChild(d);fig.appendChild(c);$('fotos').appendChild(fig)});
    $('fotos').hidden=false;
  })();

  // Topo e barra fixa
  var topo=$('topo'),barra=$('barra'),vis={inicio:true};
  function rola(){topo.classList.toggle('solido',scrollY>40)}addEventListener('scroll',rola,{passive:true});rola();
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){vis[e.target.id]=e.isIntersecting});barra.classList.toggle('fora',!!(vis.inicio||vis.avaliacao))});
    io.observe($('inicio'));io.observe($('avaliacao'));
  }

  // Formulário
  var q=new URLSearchParams(location.search);
  var ctx={utm_source:q.get('utm_source')||'',utm_medium:q.get('utm_medium')||'',utm_campaign:q.get('utm_campaign')||'',pagina:location.pathname.slice(0,120),referrer:(document.referrer||'').slice(0,200)};
  var ROTULOS={nome:'Nome',tel:'WhatsApp',cidade:'Cidade',bairro:'Bairro/condomínio',situ:'Situação do imóvel',pacote:'Pacote de interesse',mail:'E-mail',msg:'Observações',origem:'Origem do pedido',consent:'Autorização'};
  var f=$('f'),go=$('go'),sent=$('sent'),ferr=$('ferr');
  function digits(v){return String(v||'').replace(/\D/g,'')}
  f.tel.addEventListener('input',function(){
    var v=digits(f.tel.value).slice(0,11),o=v;
    if(v.length>2){var c=v.length>10?7:6;o='('+v.slice(0,2)+') '+v.slice(2,c);if(v.length>c)o+='-'+v.slice(c)}
    f.tel.value=o});
  function marca(el,on){el.classList.toggle('err',on);el.setAttribute('aria-invalid',on?'true':'false')}
  function waLink(){return 'https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent('Olá! Quero uma avaliação gratuita do meu imóvel.')}
  if(WHATSAPP){
    var w=$('wa');w.href=waLink();w.hidden=false;w.addEventListener('click',function(){track('whatsapp_click')});
    var a=document.createElement('a');a.href=waLink();a.textContent='Falar no WhatsApp';$('wa-contato').appendChild(a);$('wa-contato').hidden=false;
  }
  function sucesso(data){
    f.hidden=true;sent.hidden=false;
    sent.innerHTML=PREVIA?'<h3>Esta é uma prévia</h3><p>O formulário está funcionando, mas nenhum pedido foi enviado.</p>'
      :'<h3>Pedido enviado</h3><p>Nossa equipe entra em contato pelo WhatsApp para agendar a sua avaliação gratuita.</p><p id="copia">Se quiser garantir, </p>';
    if(!PREVIA){$('copia').appendChild(porEmail(data,'envie também pelo seu e-mail'));$('copia').appendChild(document.createTextNode('.'))}
    sent.focus({preventScroll:true});sent.scrollIntoView({block:'nearest'});
  }
  // O visitante pode mandar os mesmos dados pelo próprio e-mail, então o pedido não se perde se o envio falhar.
  function porEmail(data,texto){
    var linhas=Object.keys(ROTULOS).filter(function(k){return data[k]&&k!=='origem'&&k!=='consent'}).map(function(k){return ROTULOS[k]+': '+data[k]});
    var a=document.createElement('a');
    a.href='mailto:contato@hospedaris.com.br?subject='+encodeURIComponent('Pedido de avaliação: '+data.nome)+'&body='+encodeURIComponent('Olá! Quero uma avaliação gratuita do meu imóvel.\r\n\r\n'+linhas.join('\r\n'));
    a.textContent=texto;
    a.addEventListener('click',function(){track('lead_email_fallback',{origem:data.origem})});
    return a;
  }
  function falha(data){
    ferr.textContent='Não conseguimos enviar agora. Tente de novo ou ';
    ferr.appendChild(porEmail(data,'envie o pedido pelo seu e-mail'));
    ferr.appendChild(document.createTextNode(' (contato@hospedaris.com.br). Seus dados já vão preenchidos.'));
    track('lead_error',{origem:data.origem});
  }
  function send(data,ok,fail){
    if(PREVIA){setTimeout(ok,400);return}
    var utm=[ctx.utm_source,ctx.utm_medium,ctx.utm_campaign].filter(Boolean).join(' / ');
    var origem=[data.origem,utm&&'campanha: '+utm,'página: '+ctx.pagina,ctx.referrer&&'veio de: '+ctx.referrer].filter(Boolean).join('\n');
    var corpo=new URLSearchParams();
    Object.keys(CAMPOS).forEach(function(k){corpo.set('entry.'+CAMPOS[k],(k==='origem'?origem:data[k])||'')});
    // O Google não deixa ler a resposta: só dá para saber se o envio saiu do navegador.
    fetch(FORMULARIO,{method:'POST',mode:'no-cors',body:corpo,keepalive:true}).then(ok,fail);
  }
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(f.site.value)return;
    var n=digits(f.tel.value).length;
    marca(f.nome,!f.nome.value.trim());marca(f.tel,n!==10&&n!==11);marca(f.cidade,!f.cidade.value);
    var bad=[f.nome,f.tel,f.cidade].filter(function(x){return x.classList.contains('err')})[0];
    if(bad){ferr.textContent=bad===f.tel?'Informe o WhatsApp com DDD, com 10 ou 11 números.':'Preencha o nome, o WhatsApp e a cidade do imóvel.';bad.focus();return}
    if(!f.consent.checked){ferr.textContent='Marque a autorização de contato para enviar.';f.consent.focus();return}
    ferr.textContent='';go.disabled=true;go.textContent='Enviando...';
    track('lead_submit',{origem:'formulario',pacote:f.pacote.value,cidade:f.cidade.value});
    var dados={nome:f.nome.value.trim(),tel:f.tel.value,mail:f.mail.value.trim(),cidade:f.cidade.value,bairro:f.bairro.value.trim(),situ:f.situ.value,msg:f.msg.value.trim(),pacote:f.pacote.value,origem:'formulario',consent:'sim'};
    send(dados,function(){sucesso(dados)},function(){go.disabled=false;go.textContent='Enviar pedido';falha(dados)});
  });
  todos('[data-pack]',function(el){el.addEventListener('click',function(){
    var p=el.getAttribute('data-pack');f.pacote.value=p;
    $('pacote-nota').textContent='Pacote de interesse: '+p;$('pacote-nota').hidden=false;
    track('cta_pacote',{pacote:p})})});
  todos('[data-cta]',function(el){el.addEventListener('click',function(){track('cta_click',{local:el.getAttribute('data-cta')})})});
  f.addEventListener('focusin',function(){track('form_start')},{once:true});
})();
