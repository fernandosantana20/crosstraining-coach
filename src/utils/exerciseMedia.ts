export interface ExerciseMediaEntry {
  slug: string
  name: string
  muscleGroup: string
  equipment: string
  gifUrl: string
  imgUrl: string
  keywords: ReadonlyArray<string>
  steps: ReadonlyArray<string>
}

interface RawMediaSeed {
  slug: string
  name: string
  muscleGroup: string
  equipment: string
  keywords: ReadonlyArray<string>
  steps: ReadonlyArray<string>
}

const RAW_MEDIA_SEEDS: ReadonlyArray<RawMediaSeed> = [
  // PEITO (10)
  {
    slug: 'supino-reto-barra',
    name: 'Supino reto com barra',
    muscleGroup: 'Peito',
    equipment: 'Barra',
    keywords: ['supino reto barra', 'supino reto', 'bench press'],
    steps: [
      'Deite-se no banco plano com os pés firmes no chão e escápulas retraídas.',
      'Segure a barra com pegada ligeiramente mais larga que os ombros.',
      'Desça a barra de forma controlada até a linha média do peitoral.',
      'Empurre a barra para cima estendendo os cotovelos sem perder a estabilidade dos ombros.',
    ],
  },
  {
    slug: 'supino-inclinado-halteres',
    name: 'Supino inclinado com halteres',
    muscleGroup: 'Peito',
    equipment: 'Halteres',
    keywords: ['supino inclinado halter', 'inclinado com halter'],
    steps: [
      'Ajuste o banco entre 30° e 45° e apoie bem as costas e os pés.',
      'Inicie com os halteres alinhados ao peitoral superior e cotovelos levemente fechados.',
      'Empurre os halteres para cima aproximando-os suavemente no topo.',
      'Retorne de forma controlada alongando o peitoral superior.',
    ],
  },
  {
    slug: 'supino-inclinado-barra',
    name: 'Supino inclinado com barra',
    muscleGroup: 'Peito',
    equipment: 'Barra',
    keywords: ['supino inclinado barra', 'supino inclinado'],
    steps: [
      'Deite-se no banco inclinado a 30°–45° com a barra alinhada à parte superior do peito.',
      'Retire a barra com segurança mantendo os punhos neutros.',
      'Desça controladamente até próximo ao peitoral superior.',
      'Empurre de volta à posição inicial mantendo o tronco estável.',
    ],
  },
  {
    slug: 'supino-declinado-barra',
    name: 'Supino declinado com barra',
    muscleGroup: 'Peito',
    equipment: 'Barra',
    keywords: ['supino declinado', 'declinado'],
    steps: [
      'Prenda os pés no apoio do banco declinado e estabilize as escápulas.',
      'Desça a barra controladamente em direção à porção inferior do peitoral.',
      'Empurre a barra de volta para cima contraindo o peitoral.',
    ],
  },
  {
    slug: 'supino-reto-halteres',
    name: 'Supino reto com halteres',
    muscleGroup: 'Peito',
    equipment: 'Halteres',
    keywords: ['supino reto halter', 'supino com halter'],
    steps: [
      'Deite-se no banco reto segurando um halter em cada mão na linha do peito.',
      'Empurre os halteres para cima mantendo os cotovelos a ~45° do tronco.',
      'Desça devagar até sentir alongamento confortável no peitoral.',
    ],
  },
  {
    slug: 'peck-deck-voador',
    name: 'Peck Deck (Voador)',
    muscleGroup: 'Peito',
    equipment: 'Máquina',
    keywords: ['peck deck', 'voador', 'crucifixo maquina', 'fly maquina'],
    steps: [
      'Ajuste o assento para que os braços fiquem paralelos ao chão na linha do peitoral.',
      'Aproxime os braços à frente do corpo contraindo o peitoral no centro.',
      'Retorne lentamente sem deixar os pesos baterem.',
    ],
  },
  {
    slug: 'crossover-polia',
    name: 'Crossover na polia',
    muscleGroup: 'Peito',
    equipment: 'Polia / Cabo',
    keywords: ['crossover', 'cross over', 'polia peito', 'cabo peito'],
    steps: [
      'Segure os puxadores das polias e dê um passo à frente para estabilizar o tronco.',
      'Com os cotovelos semiflexionados, traga as mãos à frente até quase se tocarem.',
      'Retorne devagar controlando a abertura do peitoral.',
    ],
  },
  {
    slug: 'crucifixo-halteres',
    name: 'Crucifixo reto com halteres',
    muscleGroup: 'Peito',
    equipment: 'Halteres',
    keywords: ['crucifixo reto', 'crucifixo halter', 'crucifixo'],
    steps: [
      'Deite-se no banco reto com os halteres acima do peito e palmas voltadas uma para a outra.',
      'Abra os braços em arco mantendo leve flexão nos cotovelos.',
      'Feche os braços de volta ao topo contraindo o peitoral.',
    ],
  },
  {
    slug: 'flexao-bracos',
    name: 'Flexão de braços',
    muscleGroup: 'Peito',
    equipment: 'Peso Corporal',
    keywords: ['flexao de braco', 'flexão', 'push up', 'push-up'],
    steps: [
      'Apoie as mãos no chão ligeiramente mais largas que os ombros e mantenha o corpo alinhado.',
      'Desça o peitoral em direção ao solo com o abdômen contraído.',
      'Empurre o chão com firmeza retornando à extensão completa.',
    ],
  },
  {
    slug: 'mergulho-paralelas-peito',
    name: 'Paralelas (Mergulho)',
    muscleGroup: 'Peito',
    equipment: 'Peso Corporal',
    keywords: ['paralela', 'mergulho paralela', 'chest dip'],
    steps: [
      'Apoie-se nas barras paralelas e incline levemente o tronco à frente.',
      'Desça flexionando os cotovelos até próximo a 90°.',
      'Empurre o corpo para cima estendendo os braços.',
    ],
  },

  // COSTAS (10)
  {
    slug: 'puxada-frontal-polia',
    name: 'Puxada frontal na polia',
    muscleGroup: 'Costas',
    equipment: 'Polia / Cabo',
    keywords: ['puxada frontal', 'puxada alta', 'pulley frente', 'pulley costas', 'lat pulldown'],
    steps: [
      'Sente-se com as coxas presas no apoio e segure a barra com pegada aberta.',
      'Puxe a barra em direção à parte superior do peito levando os cotovelos para baixo.',
      'Controle o retorno estendendo bem os dorsais sem soltar o peso.',
    ],
  },
  {
    slug: 'remada-baixa-sentada',
    name: 'Remada baixa sentada',
    muscleGroup: 'Costas',
    equipment: 'Polia / Cabo',
    keywords: ['remada baixa', 'remada sentada', 'remada triangulo', 'seated row'],
    steps: [
      'Sente-se com a coluna ereta, joelhos semiflexionados e segure o triângulo.',
      'Puxe o puxador em direção ao abdômen aproximando as escápulas.',
      'Retorne controladamente sem curvar a lombar.',
    ],
  },
  {
    slug: 'remada-curvada-barra',
    name: 'Remada curvada com barra',
    muscleGroup: 'Costas',
    equipment: 'Barra',
    keywords: ['remada curvada', 'bent over row'],
    steps: [
      'Incline o tronco à frente mantendo a coluna neutra e o abdômen firme.',
      'Puxe a barra em direção ao umbigo mantendo os cotovelos próximos ao corpo.',
      'Desça a barra controladamente até estender os braços.',
    ],
  },
  {
    slug: 'remada-unilateral-halter',
    name: 'Remada unilateral com halter (Serrote)',
    muscleGroup: 'Costas',
    equipment: 'Halteres',
    keywords: ['remada unilateral', 'serrote', 'remada halter'],
    steps: [
      'Apoie um joelho e a mão do mesmo lado no banco mantendo a coluna alinhada.',
      'Puxe o halter em direção ao quadril contraindo o dorsal.',
      'Desça o halter de forma controlada e troque o lado ao finalizar.',
    ],
  },
  {
    slug: 'barra-fixa-pronada',
    name: 'Barra fixa pronada',
    muscleGroup: 'Costas',
    equipment: 'Peso Corporal',
    keywords: ['barra fixa', 'pull up', 'pull-up'],
    steps: [
      'Segure a barra com as palmas voltadas para frente em largura maior que os ombros.',
      'Puxe o corpo para cima até o queixo ultrapassar a barra.',
      'Desça de maneira controlada até estender os braços.',
    ],
  },
  {
    slug: 'barra-fixa-supinada',
    name: 'Barra fixa supinada (Chin-up)',
    muscleGroup: 'Costas',
    equipment: 'Peso Corporal',
    keywords: ['barra supinada', 'chin up', 'chin-up'],
    steps: [
      'Segure a barra com as palmas voltadas para você na largura dos ombros.',
      'Eleve o corpo puxando com costas e bíceps até o queixo passar a barra.',
      'Desça controladamente mantendo o core ativo.',
    ],
  },
  {
    slug: 'remada-cavalinho',
    name: 'Remada cavalinho',
    muscleGroup: 'Costas',
    equipment: 'Máquina',
    keywords: ['cavalinho', 'remada t', 't bar row'],
    steps: [
      'Posicione o tronco firme e segure as manoplas da remada cavalinho.',
      'Puxe a carga em direção ao peito fechando bem as escápulas.',
      'Retorne devagar mantendo o controle do movimento.',
    ],
  },
  {
    slug: 'pulldown-bracos-estendidos',
    name: 'Pulldown na polia (braços estendidos)',
    muscleGroup: 'Costas',
    equipment: 'Polia / Cabo',
    keywords: ['pulldown', 'pull down', 'straight arm'],
    steps: [
      'De pé frente à polia alta, incline levemente o tronco com braços estendidos.',
      'Leve a barra em arco até a linha das coxas contraindo o grande dorsal.',
      'Retorne controladamente até a altura da testa.',
    ],
  },
  {
    slug: 'levantamento-terra',
    name: 'Levantamento terra',
    muscleGroup: 'Costas',
    equipment: 'Barra',
    keywords: ['levantamento terra', 'terra barra', 'deadlift'],
    steps: [
      'Posicione os pés sob a barra, quadris encaixados e coluna completamente neutra.',
      'Empurre o chão com as pernas subindo a barra rente às canelas e coxas.',
      'Estenda o quadril no topo sem hiperestender a lombar e desça controladamente.',
    ],
  },
  {
    slug: 'extensao-lombar',
    name: 'Extensão lombar (Banco romano)',
    muscleGroup: 'Costas',
    equipment: 'Peso Corporal',
    keywords: ['lombar', 'banco romano', 'hiperextensao', 'hyperextension'],
    steps: [
      'Apoie o quadril no banco romano com os tornozelos firmes no suporte.',
      'Desça o tronco flexionando o quadril com a coluna neutra.',
      'Suba contraindo lombar e glúteos até alinhar o corpo.',
    ],
  },

  // PERNAS & PANTURRILHA (10)
  {
    slug: 'agachamento-livre',
    name: 'Agachamento livre',
    muscleGroup: 'Pernas',
    equipment: 'Barra',
    keywords: ['agachamento livre', 'agachamento barra', 'squat'],
    steps: [
      'Apoie a barra no trapézio, pés na largura dos ombros e pontas levemente abertas.',
      'Desça empurrando o quadril para trás e mantendo os joelhos alinhados aos pés.',
      'Suba empurrando o chão com força e mantendo o tronco firme.',
    ],
  },
  {
    slug: 'agachamento-smith',
    name: 'Agachamento no Smith',
    muscleGroup: 'Pernas',
    equipment: 'Máquina',
    keywords: ['agachamento smith', 'smith'],
    steps: [
      'Posicione a barra guiada sobre o trapézio e destrave com segurança.',
      'Desça de forma controlada até aproximadamente 90° nos joelhos.',
      'Empurre para cima estendendo pernas e quadril.',
    ],
  },
  {
    slug: 'leg-press-45',
    name: 'Leg Press 45°',
    muscleGroup: 'Pernas',
    equipment: 'Máquina',
    keywords: ['leg press', 'legpress', 'leg 45'],
    steps: [
      'Apoie toda a lombar e o quadril no encosto e posicione os pés na plataforma.',
      'Destrave a máquina e desça a plataforma controladamente sem tirar o quadril do banco.',
      'Empurre de volta sem hiperestender totalmente os joelhos.',
    ],
  },
  {
    slug: 'cadeira-extensora',
    name: 'Cadeira extensora',
    muscleGroup: 'Pernas',
    equipment: 'Máquina',
    keywords: ['extensora', 'cadeira extensora', 'leg extension'],
    steps: [
      'Ajuste o encosto para alinhar o joelho ao eixo da máquina e apoie o rolo nos tornozelos.',
      'Estenda os joelhos contraindo fortemente o quadríceps no topo.',
      'Desça devagar controlando o retorno.',
    ],
  },
  {
    slug: 'mesa-flexora',
    name: 'Mesa flexora',
    muscleGroup: 'Pernas',
    equipment: 'Máquina',
    keywords: ['mesa flexora', 'flexora deitada', 'lying leg curl'],
    steps: [
      'Deite-se de bruços com o rolo apoiado logo acima dos calcanhares.',
      'Flexione os joelhos trazendo o rolo em direção aos glúteos sem levantar o quadril.',
      'Retorne lentamente alongando os posteriores de coxa.',
    ],
  },
  {
    slug: 'cadeira-flexora',
    name: 'Cadeira flexora',
    muscleGroup: 'Pernas',
    equipment: 'Máquina',
    keywords: ['cadeira flexora', 'flexora sentada', 'seated leg curl'],
    steps: [
      'Sente-se travando o apoio sobre as coxas e alinhe os joelhos ao eixo da máquina.',
      'Flexione os joelhos puxando o rolo para baixo e para trás.',
      'Retorne de forma controlada até quase estender as pernas.',
    ],
  },
  {
    slug: 'terra-romeno-rdl',
    name: 'Levantamento terra romeno (RDL)',
    muscleGroup: 'Pernas',
    equipment: 'Barra',
    keywords: ['rdl', 'terra romeno', 'stiff barra', 'romanian deadlift'],
    steps: [
      'Segure a barra à frente das coxas com joelhos levemente destravados.',
      'Leve o quadril para trás descendo a barra rente às pernas com a coluna reta.',
      'Suba contraindo posteriores e glúteos até retornar à vertical.',
    ],
  },
  {
    slug: 'passada-afundo-halteres',
    name: 'Afundo / Passada com halteres',
    muscleGroup: 'Pernas',
    equipment: 'Halteres',
    keywords: ['afundo', 'passada', 'avanco', 'avanço', 'lunge'],
    steps: [
      'Segure os halteres ao lado do corpo e dê um passo firme à frente.',
      'Desça o joelho de trás em direção ao chão mantendo o tronco ereto.',
      'Empurre com a perna da frente para retornar à posição inicial.',
    ],
  },
  {
    slug: 'panturrilha-em-pe',
    name: 'Panturrilha em pé',
    muscleGroup: 'Panturrilhas',
    equipment: 'Máquina',
    keywords: ['panturrilha em pe', 'panturrilha em pé', 'gemeos em pe', 'calf raise'],
    steps: [
      'Apoie a ponta dos pés na plataforma deixando os calcanhares livres.',
      'Suba o máximo possível contraindo as panturrilhas por 1 segundo.',
      'Desça alongando bem os calcanhares antes da próxima repetição.',
    ],
  },
  {
    slug: 'panturrilha-sentada',
    name: 'Panturrilha sentada (Sóleo)',
    muscleGroup: 'Panturrilhas',
    equipment: 'Máquina',
    keywords: ['panturrilha sentada', 'soleo', 'sóleo', 'gemeos sentado'],
    steps: [
      'Sente-se com o apoio sobre os joelhos e a ponta dos pés na base.',
      'Eleve os calcanhares contraindo a panturrilha no topo.',
      'Desça lentamente para alongamento completo.',
    ],
  },

  // GLÚTEOS (6)
  {
    slug: 'elevacao-pelvica',
    name: 'Elevação pélvica',
    muscleGroup: 'Glúteos',
    equipment: 'Barra',
    keywords: ['elevacao pelvica', 'elevação pélvica', 'hip thrust', 'ponte gluteo'],
    steps: [
      'Apoie as escápulas no banco, barra protegida sobre o quadril e pés firmes no chão.',
      'Empurre o quadril para cima até alinhar tronco e coxas, contraindo forte os glúteos.',
      'Desça controladamente sem perder a tensão.',
    ],
  },
  {
    slug: 'cadeira-abdutora',
    name: 'Cadeira abdutora',
    muscleGroup: 'Glúteos',
    equipment: 'Máquina',
    keywords: ['abdutora', 'abducao', 'abdução'],
    steps: [
      'Sente-se com a coluna apoiada e a parte externa das coxas nos apoios.',
      'Abra as pernas empurrando os apoios para fora com controle.',
      'Retorne devagar mantendo a tensão nos glúteos médios.',
    ],
  },
  {
    slug: 'cadeira-adutora',
    name: 'Cadeira adutora',
    muscleGroup: 'Pernas',
    equipment: 'Máquina',
    keywords: ['adutora', 'aducao', 'adução'],
    steps: [
      'Sente-se com a parte interna das coxas encostada nos apoios.',
      'Feche as pernas aproximando os joelhos de forma controlada.',
      'Abra lentamente sem deixar a carga bater.',
    ],
  },
  {
    slug: 'stiff-halteres',
    name: 'Stiff com halteres',
    muscleGroup: 'Glúteos',
    equipment: 'Halteres',
    keywords: ['stiff', 'stiff halter'],
    steps: [
      'Segure os halteres à frente das coxas com postura firme e joelhos semiflexionados.',
      'Projete o quadril para trás descendo os halteres rente às pernas.',
      'Suba contraindo glúteos e posteriores até retornar à posição inicial.',
    ],
  },
  {
    slug: 'afundo-bulgaro',
    name: 'Afundo búlgaro',
    muscleGroup: 'Glúteos',
    equipment: 'Halteres',
    keywords: ['bulgaro', 'búlgaro', 'agachamento bulgaro'],
    steps: [
      'Apoie o peito do pé de trás em um banco e dê um passo largo à frente.',
      'Desça o quadril verticalmente mantendo o joelho da frente estável.',
      'Empurre o chão com o calcanhar da frente para subir.',
    ],
  },
  {
    slug: 'coice-gluteo-polia',
    name: 'Glúteo na polia (Coice)',
    muscleGroup: 'Glúteos',
    equipment: 'Polia / Cabo',
    keywords: ['coice', 'gluteo polia', 'glúteo na polia', 'gluteo cabo', 'kickback'],
    steps: [
      'Prenda a tornozeleira na polia baixa e segure a estrutura para estabilizar o tronco.',
      'Estenda a perna para trás contraindo o glúteo sem arquear a lombar.',
      'Retorne controladamente à posição inicial.',
    ],
  },

  // OMBROS (7)
  {
    slug: 'desenvolvimento-halteres',
    name: 'Desenvolvimento com halteres',
    muscleGroup: 'Ombros',
    equipment: 'Halteres',
    keywords: ['desenvolvimento halter', 'desenvolvimento ombro', 'shoulder press'],
    steps: [
      'Sente-se com as costas apoiadas e posicione os halteres na altura das orelhas.',
      'Empurre os halteres para cima até quase estender totalmente os cotovelos.',
      'Desça devagar controlando o retorno até a altura dos ombros.',
    ],
  },
  {
    slug: 'desenvolvimento-barra',
    name: 'Desenvolvimento militar com barra',
    muscleGroup: 'Ombros',
    equipment: 'Barra',
    keywords: ['desenvolvimento barra', 'desenvolvimento militar', 'overhead press'],
    steps: [
      'Segure a barra na largura um pouco maior que os ombros na altura da clavícula.',
      'Empurre a barra verticalmente acima da cabeça com o abdômen travado.',
      'Desça controladamente até a linha do queixo/clavícula.',
    ],
  },
  {
    slug: 'elevacao-lateral-halteres',
    name: 'Elevação lateral',
    muscleGroup: 'Ombros',
    equipment: 'Halteres',
    keywords: ['elevacao lateral', 'elevação lateral', 'lateral raise'],
    steps: [
      'Em pé com tronco firme, segure os halteres ao lado do corpo.',
      'Eleve os braços lateralmente até a linha dos ombros com cotovelos levemente flexionados.',
      'Desça devagar mantendo tensão no deltoide lateral.',
    ],
  },
  {
    slug: 'elevacao-frontal-polia',
    name: 'Elevação frontal na polia',
    muscleGroup: 'Ombros',
    equipment: 'Polia / Cabo',
    keywords: ['elevacao frontal', 'elevação frontal', 'front raise'],
    steps: [
      'Segure o puxador da polia baixa com os braços estendidos à frente das coxas.',
      'Eleve os braços até a linha dos ombros sem balançar o tronco.',
      'Retorne lentamente controlando a descida.',
    ],
  },
  {
    slug: 'crucifixo-invertido-maquina',
    name: 'Crucifixo invertido na máquina',
    muscleGroup: 'Ombros',
    equipment: 'Máquina',
    keywords: ['crucifixo invertido', 'posterior ombro', 'voador inverso', 'reverse fly'],
    steps: [
      'Sente-se de frente para o encosto do peck deck e segure as manoplas.',
      'Abra os braços para trás focando no deltoide posterior.',
      'Retorne controladamente sem soltar o peso.',
    ],
  },
  {
    slug: 'face-pull-corda',
    name: 'Face Pull na polia com corda',
    muscleGroup: 'Ombros',
    equipment: 'Polia / Cabo',
    keywords: ['face pull', 'facepull', 'puxada rosto'],
    steps: [
      'Ajuste a polia na altura do rosto e segure a corda com pegada neutra.',
      'Puxe a corda em direção à testa abrindo os cotovelos e rotacionando os ombros.',
      'Retorne devagar mantendo a postura ereta.',
    ],
  },
  {
    slug: 'encolhimento-trapezio',
    name: 'Encolhimento de ombros (Trapézio)',
    muscleGroup: 'Ombros',
    equipment: 'Halteres',
    keywords: ['encolhimento', 'trapezio', 'trapézio', 'shrug'],
    steps: [
      'Segure os halteres ao lado do corpo com os braços estendidos.',
      'Eleve os ombros em direção às orelhas segurando a contração por 1 segundo.',
      'Desça completamente relaxando os ombros de forma controlada.',
    ],
  },

  // BÍCEPS (5)
  {
    slug: 'rosca-direta-barra',
    name: 'Rosca direta com barra',
    muscleGroup: 'Bíceps',
    equipment: 'Barra',
    keywords: ['rosca direta', 'biceps barra', 'barbell curl'],
    steps: [
      'Segure a barra com palmas para cima na largura dos ombros e cotovelos junto ao tronco.',
      'Flexione os cotovelos elevando a barra até a altura do peitoral.',
      'Desça devagar até estender os braços sem balançar as costas.',
    ],
  },
  {
    slug: 'rosca-alternada-halteres',
    name: 'Rosca alternada com halteres',
    muscleGroup: 'Bíceps',
    equipment: 'Halteres',
    keywords: ['rosca alternada', 'biceps halter', 'bicep curl'],
    steps: [
      'Em pé ou sentado, segure um halter em cada mão com os braços ao lado do corpo.',
      'Flexione um braço por vez girando a palma para cima e contraindo o bíceps.',
      'Desça controladamente e repita com o outro braço.',
    ],
  },
  {
    slug: 'rosca-martelo',
    name: 'Rosca martelo',
    muscleGroup: 'Bíceps',
    equipment: 'Halteres',
    keywords: ['rosca martelo', 'martelo', 'hammer curl'],
    steps: [
      'Segure os halteres com pegada neutra (palmas voltadas uma para a outra).',
      'Flexione os cotovelos levando os halteres até a linha dos ombros.',
      'Desça controladamente mantendo os cotovelos fixos ao lado do corpo.',
    ],
  },
  {
    slug: 'rosca-scott-barra',
    name: 'Rosca Scott',
    muscleGroup: 'Bíceps',
    equipment: 'Barra',
    keywords: ['rosca scott', 'scott', 'preacher curl'],
    steps: [
      'Apoie os braços completamente no banco Scott com o peito encostado no suporte.',
      'Flexione os cotovelos elevando a barra com foco total no bíceps.',
      'Desça lentamente quase até a extensão total sem soltar a tensão.',
    ],
  },
  {
    slug: 'rosca-polia-baixa',
    name: 'Rosca na polia baixa',
    muscleGroup: 'Bíceps',
    equipment: 'Polia / Cabo',
    keywords: ['rosca polia', 'rosca cabo', 'cable curl'],
    steps: [
      'Segure a barra conectada à polia baixa mantendo os cotovelos fixos.',
      'Flexione os braços trazendo a barra em direção aos ombros.',
      'Desça devagar aproveitando a tensão contínua do cabo.',
    ],
  },

  // TRÍCEPS (5)
  {
    slug: 'triceps-corda-polia',
    name: 'Tríceps corda na polia',
    muscleGroup: 'Tríceps',
    equipment: 'Polia / Cabo',
    keywords: ['triceps corda', 'tríceps corda', 'pulley corda'],
    steps: [
      'Segure as pontas da corda na polia alta com os cotovelos junto às costelas.',
      'Estenda os cotovelos para baixo abrindo levemente as pontas da corda no final.',
      'Retorne controladamente até aproximadamente 90° nos cotovelos.',
    ],
  },
  {
    slug: 'triceps-barra-polia',
    name: 'Tríceps pulley com barra',
    muscleGroup: 'Tríceps',
    equipment: 'Polia / Cabo',
    keywords: ['triceps pulley', 'tríceps pulley', 'triceps barra', 'triceps polia', 'pushdown'],
    steps: [
      'Segure a barra reta ou V na polia alta mantendo o tronco estável.',
      'Empurre a barra para baixo até estender totalmente os cotovelos.',
      'Suba controladamente sem tirar os cotovelos da linha do tronco.',
    ],
  },
  {
    slug: 'triceps-testa-barra',
    name: 'Tríceps testa com barra W',
    muscleGroup: 'Tríceps',
    equipment: 'Barra',
    keywords: ['triceps testa', 'tríceps testa', 'testa', 'skull crusher'],
    steps: [
      'Deite-se no banco reto segurando a barra W acima do peito com braços estendidos.',
      'Flexione apenas os cotovelos descendo a barra em direção à testa.',
      'Estenda os cotovelos de volta ao topo contraindo o tríceps.',
    ],
  },
  {
    slug: 'triceps-frances-halter',
    name: 'Tríceps francês com halter',
    muscleGroup: 'Tríceps',
    equipment: 'Halteres',
    keywords: ['triceps frances', 'tríceps francês', 'frances', 'francês'],
    steps: [
      'Sentado ou em pé, segure o halter acima da cabeça com os cotovelos apontados para cima.',
      'Desça o halter atrás da cabeça alongando bem o tríceps.',
      'Estenda os cotovelos retornando o halter ao topo.',
    ],
  },
  {
    slug: 'mergulho-banco-triceps',
    name: 'Tríceps no banco (Mergulho)',
    muscleGroup: 'Tríceps',
    equipment: 'Peso Corporal',
    keywords: ['triceps banco', 'mergulho banco', 'triceps dip'],
    steps: [
      'Apoie as mãos na borda do banco atrás do corpo com os pés apoiados à frente.',
      'Desça o quadril flexionando os cotovelos até próximo a 90°.',
      'Empurre o banco para subir estendendo os braços.',
    ],
  },

  // ANTEBRAÇO (1)
  {
    slug: 'rosca-punho-barra',
    name: 'Rosca punho com barra',
    muscleGroup: 'Antebraço',
    equipment: 'Barra',
    keywords: ['rosca punho', 'antebraco', 'antebraço', 'wrist curl'],
    steps: [
      'Apoie os antebraços sobre o banco ou coxas com as palmas voltadas para cima.',
      'Flexione os punhos elevando a barra com controle.',
      'Desça devagar alongando os flexores do antebraço.',
    ],
  },

  // ABDÔMEN (4)
  {
    slug: 'prancha-isometrica',
    name: 'Prancha isométrica',
    muscleGroup: 'Abdômen',
    equipment: 'Peso Corporal',
    keywords: ['prancha', 'plank'],
    steps: [
      'Apoie os antebraços e a ponta dos pés no solo mantendo o corpo em linha reta.',
      'Contraia abdômen e glúteos evitando deixar o quadril cair ou subir demais.',
      'Mantenha a respiração constante pelo tempo prescrito.',
    ],
  },
  {
    slug: 'abdominal-maquina',
    name: 'Abdominal supra na máquina',
    muscleGroup: 'Abdômen',
    equipment: 'Máquina',
    keywords: ['abdominal supra', 'abdominal maquina', 'abdominal máquina', 'crunch'],
    steps: [
      'Sente-se na máquina segurando os apoios junto aos ombros.',
      'Flexione o tronco para frente contraindo o abdômen e expirando o ar.',
      'Retorne lentamente sem soltar a carga.',
    ],
  },
  {
    slug: 'elevacao-pernas-barra',
    name: 'Elevação de pernas (Infra)',
    muscleGroup: 'Abdômen',
    equipment: 'Peso Corporal',
    keywords: ['abdominal infra', 'elevacao de pernas', 'elevação de pernas', 'leg raise'],
    steps: [
      'Segure a barra fixa ou apoie os antebraços no suporte de paralelas.',
      'Eleve as pernas contraindo o abdômen inferior sem usar impulso excessivo.',
      'Desça controladamente até a posição inicial.',
    ],
  },
  {
    slug: 'rotacao-russa',
    name: 'Abdominal oblíquo (Rotação russa)',
    muscleGroup: 'Abdômen',
    equipment: 'Peso Corporal',
    keywords: ['obliquo', 'oblíquo', 'rotacao russa', 'rotação russa', 'russian twist'],
    steps: [
      'Sente-se inclinando o tronco levemente para trás com o abdômen ativado.',
      'Gire o tronco alternadamente para a direita e para a esquerda de forma controlada.',
      'Mantenha a coluna alinhada durante todo o movimento.',
    ],
  },

  // CARDIO & FUNCIONAL (4)
  {
    slug: 'bike-ergometrica',
    name: 'Bike ergométrica',
    muscleGroup: 'Cardio',
    equipment: 'Cardio',
    keywords: ['bike', 'bicicleta', 'spinning', 'ergometrica'],
    steps: [
      'Ajuste a altura do banco para manter leve flexão do joelho no ponto mais baixo do pedal.',
      'Pedale em ritmo constante ajustando a carga conforme a zona alvo.',
    ],
  },
  {
    slug: 'esteira-corrida',
    name: 'Esteira / Corrida',
    muscleGroup: 'Cardio',
    equipment: 'Cardio',
    keywords: ['esteira', 'corrida', 'caminhada', 'run', 'treadmill'],
    steps: [
      'Inicie com 3 minutos de caminhada leve para aquecimento.',
      'Mantenha postura ereta, passada confortável e respiração ritmada.',
    ],
  },
  {
    slug: 'pular-corda',
    name: 'Pular corda (Jump Rope)',
    muscleGroup: 'Cardio',
    equipment: 'Cardio',
    keywords: ['corda', 'pular corda', 'double under', 'jump rope'],
    steps: [
      'Segure as manoplas com os cotovelos próximos ao tronco e gire pelos punhos.',
      'Salte baixo amortecendo o impacto na ponta dos pés.',
    ],
  },
  {
    slug: 'burpee',
    name: 'Burpee',
    muscleGroup: 'Cardio',
    equipment: 'Peso Corporal',
    keywords: ['burpee', 'burpees'],
    steps: [
      'Agache, apoie as mãos no chão e leve os pés para trás em posição de prancha.',
      'Desça o peito ao solo, retorne os pés para perto das mãos e finalize com salto vertical.',
    ],
  },
]

export const EXERCISE_MEDIA_LIBRARY: ReadonlyArray<ExerciseMediaEntry> = RAW_MEDIA_SEEDS.map((item) => ({
  ...item,
  gifUrl: `/exercises/gif/${item.slug}.gif${item.slug === 'coice-gluteo-polia' ? '?v=2' : ''}`,
  imgUrl: `/exercises/img/${item.slug}.jpg${item.slug === 'coice-gluteo-polia' ? '?v=2' : ''}`,
}))

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Resolves the best matching local exercise media (GIF + JPG thumbnail + PT-BR execution steps)
 * for any exercise name in the workout plan. Returns null if no curated asset matches cleanly,
 * allowing callers to fall back to procedural vector animations.
 */
export function resolveExerciseMedia(exerciseName: string): ExerciseMediaEntry | null {
  const norm = normalizeText(exerciseName)
  if (!norm) return null

  // 1. Exact name match
  for (const entry of EXERCISE_MEDIA_LIBRARY) {
    if (normalizeText(entry.name) === norm) return entry
  }

  // 2. Keyword scoring (prefer longest / most specific match)
  let bestEntry: ExerciseMediaEntry | null = null
  let bestScore = 0

  for (const entry of EXERCISE_MEDIA_LIBRARY) {
    for (const kw of entry.keywords) {
      const nkw = normalizeText(kw)
      if (!nkw) continue
      if (norm.includes(nkw)) {
        const score = nkw.length + (norm === nkw ? 50 : 0)
        if (score > bestScore) {
          bestScore = score
          bestEntry = entry
        }
      }
    }
  }

  return bestEntry
}
