import { Exercise, MuscleGroup } from '../types';
import { EXPANDED_EXERCISES } from './expandedExercises';

export const MUSCLE_GROUPS: { id: MuscleGroup; label: string; subtitle: string }[] = [
  { id: 'Peito', label: 'Peito', subtitle: 'Peitoral maior e menor' },
  { id: 'Costas', label: 'Costas', subtitle: 'Dorsal, trapézio e romboides' },
  { id: 'Ombros', label: 'Ombros', subtitle: 'Deltoide anterior, lateral e posterior' },
  { id: 'Bíceps', label: 'Bíceps', subtitle: 'Cabeça longa, curta e braquial' },
  { id: 'Tríceps', label: 'Tríceps', subtitle: 'Cabeça longa, lateral e medial' },
  { id: 'Antebraço', label: 'Antebraço', subtitle: 'Flexores e extensores do punho' },
  { id: 'Abdômen', label: 'Abdômen', subtitle: 'Reto abdominal, oblíquos e core' },
  { id: 'Pernas', label: 'Pernas', subtitle: 'Quadríceps e posteriores de coxa' },
  { id: 'Glúteos', label: 'Glúteos', subtitle: 'Glúteo máximo, médio e mínimo' },
  { id: 'Panturrilhas', label: 'Panturrilhas', subtitle: 'Gastrocnêmio e sóleo' },
  { id: 'Cardio', label: 'Cardio', subtitle: 'Resistência cardiovascular' },
];

export const INITIAL_EXERCISES: Exercise[] = [
  // ===================== PEITO =====================
  {
    id: 'supino-reto-barra',
    name: 'Supino Reto com Barra',
    englishName: 'Barbell Bench Press',
    primaryMuscle: 'Peito',
    secondaryMuscles: ['Tríceps', 'Ombros'],
    equipment: 'Banco Reto + Barra Olímpica',
    equipmentCategory: 'Barra',
    machineSetup: 'Posicione os olhos exatamente abaixo da barra no suporte. Trave os pés firmes no chão e mantenha leve arco natural na lombar.',
    difficulty: 'Intermediário',
    steps: [
      'Deite no banco reto com as escápulas retraídas (ombros encaixados para trás).',
      'Segure a barra um pouco mais larga que a largura dos ombros.',
      'Desça a barra controladamente até a linha média do peitoral, mantendo cotovelos a ~45°.',
      'Empurre a barra de volta até estender os braços sem perder o encaixe dos ombros.'
    ],
    tips: [
      'Evite abrir os cotovelos a 90° para proteger os ombros.',
      'Mantenha os glúteos apoiados no banco durante toda a execução.'
    ],
    breathing: 'Inspire ao descer a barra; expire forte ao empurrar para cima.',
    animationType: 'bench_press',
    defaultSets: 4,
    defaultReps: 10,
    defaultRestSeconds: 90,
    defaultWeightKg: 50
  },
  {
    id: 'supino-inclinado-halteres',
    name: 'Supino Inclinado com Halteres',
    englishName: 'Incline Dumbbell Press',
    primaryMuscle: 'Peito',
    secondaryMuscles: ['Ombros', 'Tríceps'],
    equipment: 'Banco Inclinado (30°-45°) + Halteres',
    equipmentCategory: 'Halteres',
    machineSetup: 'Ajuste o encosto do banco entre 30° e 45° (acima disso transfere muito para o ombro). Apoie os halteres nas coxas para subir.',
    difficulty: 'Iniciante',
    steps: [
      'Sente no banco inclinado e traga os halteres na altura dos ombros com palmas voltadas para frente.',
      'Empurre os halteres para cima em leve arco até quase se tocarem no topo.',
      'Desça devagar sentindo o alongamento na parte superior do peitoral.',
      'Repita mantendo o punho alinhado com o cotovelo.'
    ],
    tips: [
      'Não bata os halteres no topo para manter tensão constante no peitoral superior.',
      'Controle a descida por 2 a 3 segundos.'
    ],
    breathing: 'Inspire na descida; expire durante a subida.',
    animationType: 'incline_press',
    defaultSets: 4,
    defaultReps: 10,
    defaultRestSeconds: 90,
    defaultWeightKg: 20
  },
  {
    id: 'peck-deck-voador',
    name: 'Crucifixo Máquina (Peck Deck)',
    englishName: 'Machine Chest Fly (Peck Deck)',
    primaryMuscle: 'Peito',
    secondaryMuscles: ['Ombros'],
    equipment: 'Máquina Peck Deck / Voador',
    equipmentCategory: 'Máquina',
    machineSetup: 'Regule a altura do banco para que as manoplas fiquem alinhadas com o meio do peito. Ajuste os braços da máquina no ponto médio de abertura.',
    difficulty: 'Iniciante',
    steps: [
      'Apoie totalmente as costas e a cabeça no encosto da máquina.',
      'Segure as manoplas com os cotovelos levemente flexionados.',
      'Feche os braços à frente do peito contraindo bem o peitoral por 1 segundo.',
      'Retorne devagar até sentir alongar sem deixar os pesos baterem.'
    ],
    tips: [
      'Pense em aproximar os cotovelos, não apenas as mãos.',
      'Excelente máquina para iniciantes isolarem o peitoral com segurança.'
    ],
    breathing: 'Expire ao fechar os braços; inspire ao abrir.',
    animationType: 'fly_machine',
    defaultSets: 3,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 40
  },
  {
    id: 'crossover-polia-alta',
    name: 'Crossover na Polia Alta',
    englishName: 'High Cable Crossover',
    primaryMuscle: 'Peito',
    secondaryMuscles: ['Ombros', 'Abdômen'],
    equipment: 'Polia Dupla (Cross Over) + Pegadores D',
    equipmentCategory: 'Polia / Cabo',
    machineSetup: 'Coloque ambas as polias na posição mais alta. Escolha carga simétrica nos dois lados e dê um passo à frente.',
    difficulty: 'Intermediário',
    steps: [
      'Incline levemente o tronco à frente com uma perna na frente para estabilidade.',
      'Com cotovelos semiflexionados, puxe os cabos para baixo e para o centro.',
      'Cruze ou aproxime as mãos na altura do umbigo contraindo o peitoral inferior.',
      'Volte controladamente até a linha dos ombros.'
    ],
    tips: [
      'Mantenha o ângulo dos cotovelos fixo — não transforme em um empurrão de tríceps.'
    ],
    breathing: 'Expire ao fechar na frente; inspire ao abrir.',
    animationType: 'cable_crossover',
    defaultSets: 3,
    defaultReps: 15,
    defaultRestSeconds: 60,
    defaultWeightKg: 15
  },
  {
    id: 'flexao-bracos',
    name: 'Flexão de Braços',
    englishName: 'Push-Up',
    primaryMuscle: 'Peito',
    secondaryMuscles: ['Tríceps', 'Ombros', 'Abdômen'],
    equipment: 'Peso Corporal (Colchonete opcional)',
    equipmentCategory: 'Peso Corporal',
    machineSetup: 'Não requer aparelho. Apoie as mãos no chão um pouco mais abertas que os ombros.',
    difficulty: 'Iniciante',
    steps: [
      'Mantenha o corpo em linha reta da cabeça aos calcanhares, ativando o abdômen.',
      'Flexione os cotovelos descendo o peito próximo ao chão.',
      'Empurre o chão com firmeza retornando à posição inicial.'
    ],
    tips: [
      'Se estiver difícil, apoie os joelhos no colchonete mantendo o tronco reto.'
    ],
    breathing: 'Inspire descendo; expire subindo.',
    animationType: 'pushup',
    defaultSets: 3,
    defaultReps: 15,
    defaultRestSeconds: 60,
    defaultWeightKg: 0
  },

  // ===================== COSTAS =====================
  {
    id: 'puxada-alta-frente',
    name: 'Puxada Alta na Polia (Pulley Frente)',
    englishName: 'Lat Pulldown',
    primaryMuscle: 'Costas',
    secondaryMuscles: ['Bíceps', 'Antebraço'],
    equipment: 'Polia Alta (Pulley) + Barra Aberta',
    equipmentCategory: 'Polia / Cabo',
    machineSetup: 'Ajuste o apoio de joelhos bem firme sobre as coxas para que seu corpo não levante com a carga.',
    difficulty: 'Iniciante',
    steps: [
      'Segure a barra com pegada pronada (palmas para frente) mais aberta que os ombros.',
      'Incline o tronco levemente para trás (~15°) e estufe o peito.',
      'Puxe a barra em direção à parte superior do peito, levando os cotovelos para baixo.',
      'Retorne devagar alongando bem as dorsais no topo.'
    ],
    tips: [
      'Evite puxar a barra atrás da nuca; na frente é mais seguro e eficiente.',
      'Foque em puxar pelos cotovelos, não pelos bíceps.'
    ],
    breathing: 'Expire ao puxar para baixo; inspire ao subir a barra.',
    animationType: 'lat_pulldown',
    defaultSets: 4,
    defaultReps: 10,
    defaultRestSeconds: 75,
    defaultWeightKg: 45
  },
  {
    id: 'remada-baixa-triangulo',
    name: 'Remada Baixa com Triângulo',
    englishName: 'Seated Cable Row',
    primaryMuscle: 'Costas',
    secondaryMuscles: ['Bíceps', 'Antebraço'],
    equipment: 'Máquina de Remada Baixa + Triângulo',
    equipmentCategory: 'Polia / Cabo',
    machineSetup: 'Encaixe o pegador triângulo na polia baixa. Apoie os pés na plataforma mantendo joelhos levemente flexionados.',
    difficulty: 'Iniciante',
    steps: [
      'Mantenha a coluna ereta e o peito aberto.',
      'Puxe o triângulo em direção ao umbigo, juntando as escápulas atrás.',
      'Segure a contração nas costas por 1 segundo.',
      'Estenda os braços devagar sem curvar a lombar.'
    ],
    tips: [
      'Não balance o tronco excessivamente para trás para roubar carga.'
    ],
    breathing: 'Expire ao puxar; inspire ao estender.',
    animationType: 'seated_row',
    defaultSets: 4,
    defaultReps: 12,
    defaultRestSeconds: 75,
    defaultWeightKg: 40
  },
  {
    id: 'remada-curvada-barra',
    name: 'Remada Curvada com Barra',
    englishName: 'Barbell Bent-Over Row',
    primaryMuscle: 'Costas',
    secondaryMuscles: ['Bíceps', 'Abdômen', 'Antebraço'],
    equipment: 'Barra Olímpica / Barra Reta',
    equipmentCategory: 'Barra',
    machineSetup: 'Monte as anilhas com presilhas. Fique em pé com pés na largura dos ombros e joelhos destravados.',
    difficulty: 'Avançado',
    steps: [
      'Incline o tronco à frente cerca de 45°, mantendo a coluna neutra e firme.',
      'Segure a barra na largura dos ombros e puxe em direção à linha do umbigo.',
      'Aperte bem o meio das costas no ponto mais alto.',
      'Desça a barra controladamente até quase estender os braços.'
    ],
    tips: [
      'Ative o abdômen o tempo todo para proteger a região lombar.'
    ],
    breathing: 'Expire ao puxar a barra; inspire ao descer.',
    animationType: 'barbell_row',
    defaultSets: 4,
    defaultReps: 8,
    defaultRestSeconds: 90,
    defaultWeightKg: 50
  },
  {
    id: 'barra-fixa-graviton',
    name: 'Barra Fixa / Graviton',
    englishName: 'Pull-Up / Assisted Pull-Up',
    primaryMuscle: 'Costas',
    secondaryMuscles: ['Bíceps', 'Antebraço', 'Abdômen'],
    equipment: 'Máquina Graviton ou Barra Fixa',
    equipmentCategory: 'Máquina',
    machineSetup: 'No Graviton, quanto MAIOR o peso selecionado na torre, MAIOR a ajuda (mais leve fica). Apoie os joelhos na plataforma.',
    difficulty: 'Intermediário',
    steps: [
      'Segure as manoplas superiores mais abertas que os ombros.',
      'Puxe o corpo para cima até o queixo passar da linha das mãos.',
      'Desça controladamente até alongar completamente as costas.'
    ],
    tips: [
      'Evite dar impulsos com as pernas; foque na força das dorsais.'
    ],
    breathing: 'Expire na subida; inspire na descida.',
    animationType: 'pullup',
    defaultSets: 3,
    defaultReps: 10,
    defaultRestSeconds: 90,
    defaultWeightKg: 25
  },

  // ===================== OMBROS =====================
  {
    id: 'desenvolvimento-halteres',
    name: 'Desenvolvimento com Halteres',
    englishName: 'Dumbbell Shoulder Press',
    primaryMuscle: 'Ombros',
    secondaryMuscles: ['Tríceps'],
    equipment: 'Banco a 80°-90° + Halteres',
    equipmentCategory: 'Halteres',
    machineSetup: 'Deixe o encosto quase reto (um pino abaixo de 90° é mais confortável para o ombro). Apoie bem a lombar.',
    difficulty: 'Iniciante',
    steps: [
      'Posicione os halteres na altura das orelhas com cotovelos levemente à frente do tronco.',
      'Empurre os halteres para cima até quase estender os cotovelos.',
      'Desça devagar de volta à linha das orelhas.'
    ],
    tips: [
      'Não arqueie a lombar ao empurrar; mantenha o abdômen contraído.'
    ],
    breathing: 'Expire ao empurrar para cima; inspire ao descer.',
    animationType: 'shoulder_press',
    defaultSets: 4,
    defaultReps: 10,
    defaultRestSeconds: 75,
    defaultWeightKg: 14
  },
  {
    id: 'elevacao-lateral-halteres',
    name: 'Elevação Lateral com Halteres',
    englishName: 'Dumbbell Lateral Raise',
    primaryMuscle: 'Ombros',
    secondaryMuscles: ['Antebraço'],
    equipment: 'Halteres (Em pé)',
    equipmentCategory: 'Halteres',
    machineSetup: 'Escolha halteres moderados para evitar compensar com o trapézio. Fique em pé com postura firme.',
    difficulty: 'Iniciante',
    steps: [
      'Segure os halteres ao lado do corpo com cotovelos levemente dobrados.',
      'Eleve os braços lateralmente até a altura dos ombros (formando um "T").',
      'Segure brevemente no topo e desça devagar controlando o peso.'
    ],
    tips: [
      'Mantenha o cotovelo sempre um pouco acima do punho no topo.',
      'Não passe muito da linha dos ombros.'
    ],
    breathing: 'Expire ao subir os braços; inspire ao descer.',
    animationType: 'lateral_raise',
    defaultSets: 4,
    defaultReps: 15,
    defaultRestSeconds: 60,
    defaultWeightKg: 8
  },
  {
    id: 'elevacao-frontal-polia',
    name: 'Elevação Frontal na Polia',
    englishName: 'Cable Front Raise',
    primaryMuscle: 'Ombros',
    secondaryMuscles: ['Peito'],
    equipment: 'Polia Baixa + Corda ou Barra Reta',
    equipmentCategory: 'Polia / Cabo',
    machineSetup: 'Prenda a corda ou barra curta na polia mais baixa. Fique de costas para a torre com o cabo passando entre as pernas.',
    difficulty: 'Iniciante',
    steps: [
      'Segure o pegador com braços estendidos à frente das coxas.',
      'Eleve os braços à frente até a altura dos olhos.',
      'Desça lentamente mantendo tensão constante no deltoide anterior.'
    ],
    tips: [
      'Mantenha o tronco imóvel sem jogar o corpo para trás.'
    ],
    breathing: 'Expire subindo; inspire descendo.',
    animationType: 'front_raise',
    defaultSets: 3,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 15
  },

  // ===================== BÍCEPS =====================
  {
    id: 'rosca-direta-barra',
    name: 'Rosca Direta com Barra W',
    englishName: 'EZ-Bar Bicep Curl',
    primaryMuscle: 'Bíceps',
    secondaryMuscles: ['Antebraço'],
    equipment: 'Barra W (EZ) + Anilhas',
    equipmentCategory: 'Barra',
    machineSetup: 'A Barra W reduz a pressão nos punhos comparada à barra reta. Segure na curvatura natural com palmas para cima.',
    difficulty: 'Iniciante',
    steps: [
      'Em pé, mantenha os cotovelos fixos próximos às costelas.',
      'Flexione os cotovelos trazendo a barra até a altura dos ombros.',
      'Contraia bem o bíceps no topo e desça devagar até quase estender totalmente.'
    ],
    tips: [
      'Evite jogar os cotovelos para frente ou balançar a coluna.'
    ],
    breathing: 'Expire ao subir a barra; inspire ao descer.',
    animationType: 'bicep_curl',
    defaultSets: 4,
    defaultReps: 10,
    defaultRestSeconds: 60,
    defaultWeightKg: 24
  },
  {
    id: 'rosca-martelo-halteres',
    name: 'Rosca Martelo com Halteres',
    englishName: 'Dumbbell Hammer Curl',
    primaryMuscle: 'Bíceps',
    secondaryMuscles: ['Antebraço'],
    equipment: 'Halteres',
    equipmentCategory: 'Halteres',
    machineSetup: 'Pegada neutra (palmas voltadas uma para a outra, como segurando um martelo).',
    difficulty: 'Iniciante',
    steps: [
      'Com os braços ao lado do corpo, suba os halteres mantendo as palmas voltadas para dentro.',
      'Contraia o braquial e o antebraço no topo.',
      'Desça de forma controlada sem soltar o peso.'
    ],
    tips: [
      'Excelente para dar volume lateral ao braço e fortalecer o antebraço.'
    ],
    breathing: 'Expire na subida; inspire na descida.',
    animationType: 'hammer_curl',
    defaultSets: 3,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 12
  },
  {
    id: 'rosca-scott-maquina',
    name: 'Rosca Scott na Máquina',
    englishName: 'Machine Preacher Curl',
    primaryMuscle: 'Bíceps',
    secondaryMuscles: ['Antebraço'],
    equipment: 'Máquina Rosca Scott',
    equipmentCategory: 'Máquina',
    machineSetup: 'Ajuste o banco para que as axilas fiquem encaixadas no topo do apoio inclinado e os cotovelos alinhados com o eixo da máquina.',
    difficulty: 'Iniciante',
    steps: [
      'Apoie totalmente a parte de trás dos braços no estofado.',
      'Flexione os cotovelos puxando a alavanca até contrair totalmente o bíceps.',
      'Desça devagar sem hiperestender os cotovelos no final.'
    ],
    tips: [
      'Não tire os cotovelos do apoio durante o movimento.'
    ],
    breathing: 'Expire ao puxar; inspire ao estender.',
    animationType: 'preacher_curl',
    defaultSets: 3,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 25
  },

  // ===================== TRÍCEPS =====================
  {
    id: 'triceps-pulley-corda',
    name: 'Tríceps Pulley com Corda',
    englishName: 'Tricep Rope Pushdown',
    primaryMuscle: 'Tríceps',
    secondaryMuscles: ['Antebraço'],
    equipment: 'Polia Alta + Corda',
    equipmentCategory: 'Polia / Cabo',
    machineSetup: 'Coloque a polia no topo e conecte a corda. Dê um pequeno passo para trás e incline levemente o tronco.',
    difficulty: 'Iniciante',
    steps: [
      'Trave os cotovelos colados ao lado do tronco.',
      'Empurre a corda para baixo até estender totalmente os braços.',
      'No final do movimento, afaste levemente as pontas da corda para ativar mais o tríceps.',
      'Retorne controladamente até o antebraço passar um pouco de 90°.'
    ],
    tips: [
      'Os cotovelos funcionam como dobradiças fixas — não deixe que subam.'
    ],
    breathing: 'Expire ao empurrar para baixo; inspire ao retornar.',
    animationType: 'tricep_pushdown',
    defaultSets: 4,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 25
  },
  {
    id: 'triceps-frances-polia',
    name: 'Tríceps Francês na Polia (Acima da Cabeça)',
    englishName: 'Overhead Cable Tricep Extension',
    primaryMuscle: 'Tríceps',
    secondaryMuscles: ['Abdômen'],
    equipment: 'Polia Média/Baixa + Corda',
    equipmentCategory: 'Polia / Cabo',
    machineSetup: 'Ajuste a polia na altura da cintura ou embaixo. Fique de costas para a máquina com um pé na frente.',
    difficulty: 'Intermediário',
    steps: [
      'Segure a corda atrás da cabeça com cotovelos apontados para frente/cima.',
      'Estenda os braços à frente e para cima sem abrir muito os cotovelos.',
      'Retorne devagar alongando bem a cabeça longa do tríceps.'
    ],
    tips: [
      'Um dos melhores exercícios para hipertrofia da cabeça longa do tríceps.'
    ],
    breathing: 'Expire ao estender; inspire ao flexionar.',
    animationType: 'tricep_overhead',
    defaultSets: 3,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 20
  },
  {
    id: 'mergulho-maquina-triceps',
    name: 'Mergulho na Máquina (Tríceps Paralela)',
    englishName: 'Machine Tricep Dip',
    primaryMuscle: 'Tríceps',
    secondaryMuscles: ['Peito', 'Ombros'],
    equipment: 'Máquina de Mergulho (Dip)',
    equipmentCategory: 'Máquina',
    machineSetup: 'Regule o assento para que seus ombros fiquem relaxados ao segurar as alavancas. Use o cinto de apoio se a carga for alta.',
    difficulty: 'Iniciante',
    steps: [
      'Segure as manoplas com o tronco ereto e cotovelos voltados para trás.',
      'Empurre as alavancas para baixo até quase estender totalmente os braços.',
      'Suba controladamente até os cotovelos chegarem a 90°.'
    ],
    tips: [
      'Quanto mais ereto o tronco, maior o foco no tríceps.'
    ],
    breathing: 'Expire empurrando; inspire subindo.',
    animationType: 'tricep_dip',
    defaultSets: 3,
    defaultReps: 12,
    defaultRestSeconds: 75,
    defaultWeightKg: 45
  },

  // ===================== ANTEBRAÇO =====================
  {
    id: 'rosca-punho-barra',
    name: 'Rosca de Punho com Barra',
    englishName: 'Barbell Wrist Curl',
    primaryMuscle: 'Antebraço',
    secondaryMuscles: [],
    equipment: 'Banco Reto + Barra Reta',
    equipmentCategory: 'Barra',
    machineSetup: 'Sente no banco reto e apoie os antebraços nas coxas com os punhos livres para fora dos joelhos.',
    difficulty: 'Iniciante',
    steps: [
      'Segure a barra com as palmas voltadas para cima.',
      'Deixe a barra rolar suavemente até a ponta dos dedos.',
      'Flexione os punhos enrolando a barra para cima ao máximo.'
    ],
    tips: [
      'Movimento curto e controlado, sem tirar os antebraços das coxas.'
    ],
    breathing: 'Expire ao flexionar os punhos; inspire ao descer.',
    animationType: 'wrist_curl',
    defaultSets: 3,
    defaultReps: 15,
    defaultRestSeconds: 45,
    defaultWeightKg: 14
  },

  // ===================== ABDÔMEN =====================
  {
    id: 'abdominal-polia-crunch',
    name: 'Abdominal Supra na Polia (Crunch)',
    englishName: 'Cable Crunch',
    primaryMuscle: 'Abdômen',
    secondaryMuscles: [],
    equipment: 'Polia Alta + Corda + Colchonete',
    equipmentCategory: 'Polia / Cabo',
    machineSetup: 'Coloque a corda na polia alta e um colchonete no chão para apoiar os joelhos.',
    difficulty: 'Intermediário',
    steps: [
      'Ajoelhe-se e segure as pontas da corda ao lado das têmporas/cabeça.',
      'Flexione a coluna enrolando o tronco em direção às coxas (pense em aproximar as costelas da pelve).',
      'Contraia forte o abdômen por 1 segundo e retorne controladamente.'
    ],
    tips: [
      'Não sente nos calcanhares — mantenha o quadril fixo para o abdômen fazer o trabalho.'
    ],
    breathing: 'Expire todo o ar ao enrolar para baixo; inspire subindo.',
    animationType: 'crunch',
    defaultSets: 4,
    defaultReps: 15,
    defaultRestSeconds: 45,
    defaultWeightKg: 30
  },
  {
    id: 'prancha-isometrica',
    name: 'Prancha Isométrica',
    englishName: 'Forearm Plank',
    primaryMuscle: 'Abdômen',
    secondaryMuscles: ['Ombros', 'Glúteos'],
    equipment: 'Colchonete (Peso Corporal)',
    equipmentCategory: 'Peso Corporal',
    machineSetup: 'Use um colchonete para apoiar os antebraços confortavelmente.',
    difficulty: 'Iniciante',
    steps: [
      'Apoie os antebraços no chão com cotovelos exatamente abaixo dos ombros.',
      'Estenda as pernas e mantenha o corpo perfeitamente alinhado.',
      'Contraia abdômen e glúteos mantendo a posição (reps = segundos).'
    ],
    tips: [
      'Não deixe o quadril cair nem subir demais.'
    ],
    breathing: 'Respire de forma contínua e controlada sem prender o ar.',
    animationType: 'plank',
    defaultSets: 3,
    defaultReps: 45,
    defaultRestSeconds: 45,
    defaultWeightKg: 0
  },
  {
    id: 'elevacao-pernas-paralela',
    name: 'Elevação de Pernas na Paralela',
    englishName: 'Captain Chair Leg Raise',
    primaryMuscle: 'Abdômen',
    secondaryMuscles: ['Pernas'],
    equipment: 'Aparelho Paralela Abdominal',
    equipmentCategory: 'Máquina',
    machineSetup: 'Encoste bem a lombar no apoio traseiro e firme os antebraços nos estofados laterais.',
    difficulty: 'Intermediário',
    steps: [
      'Com o corpo suspenso, eleve os joelhos (ou pernas estendidas) em direção ao peito.',
      'Enrole levemente o quadril no topo para ativar a porção infra do abdômen.',
      'Desça devagar sem balançar o corpo.'
    ],
    tips: [
      'Iniciantes podem começar elevando os joelhos dobrados.'
    ],
    breathing: 'Expire ao subir as pernas; inspire ao descer.',
    animationType: 'leg_raise',
    defaultSets: 3,
    defaultReps: 15,
    defaultRestSeconds: 45,
    defaultWeightKg: 0
  },

  // ===================== PERNAS =====================
  {
    id: 'agachamento-livre-barra',
    name: 'Agachamento Livre com Barra',
    englishName: 'Barbell Back Squat',
    primaryMuscle: 'Pernas',
    secondaryMuscles: ['Glúteos', 'Abdômen'],
    equipment: 'Rack de Agachamento + Barra Olímpica',
    equipmentCategory: 'Barra',
    machineSetup: 'Ajuste os ganchos na altura do meio do peito e coloque as travas de segurança na altura da sua posição mais baixa.',
    difficulty: 'Avançado',
    steps: [
      'Apoie a barra no trapézio (nunca diretamente sobre as vértebras do pescoço).',
      'Pés na largura dos ombros com pontas levemente abertas.',
      'Agache levando o quadril para trás e para baixo até as coxas ficarem paralelas ao chão.',
      'Empurre o chão com a planta inteira dos pés para subir.'
    ],
    tips: [
      'Mantenha os joelhos alinhados na direção das pontas dos pés.',
      'Olhe para um ponto fixo à frente.'
    ],
    breathing: 'Inspire e trave o abdômen antes de descer; expire na subida.',
    animationType: 'squat',
    defaultSets: 4,
    defaultReps: 10,
    defaultRestSeconds: 120,
    defaultWeightKg: 60
  },
  {
    id: 'leg-press-45',
    name: 'Leg Press 45°',
    englishName: '45-Degree Leg Press',
    primaryMuscle: 'Pernas',
    secondaryMuscles: ['Glúteos', 'Panturrilhas'],
    equipment: 'Máquina Leg Press 45°',
    equipmentCategory: 'Máquina',
    machineSetup: 'Apoie totalmente as costas e o quadril no banco. Posicione os pés no meio da plataforma na largura dos ombros.',
    difficulty: 'Iniciante',
    steps: [
      'Empurre a plataforma e destrave as alavancas laterais de segurança.',
      'Desça controladamente até os joelhos formarem cerca de 90°, sem tirar a lombar do banco.',
      'Empurre a plataforma de volta sem travar completamente os joelhos no topo.'
    ],
    tips: [
      'NUNCA hiperestenda/trave os joelhos no topo da repetição.',
      'Pés um pouco mais altos ativam mais glúteos e posteriores.'
    ],
    breathing: 'Inspire na descida; expire forte ao empurrar.',
    animationType: 'leg_press',
    defaultSets: 4,
    defaultReps: 12,
    defaultRestSeconds: 90,
    defaultWeightKg: 140
  },
  {
    id: 'cadeira-extensora',
    name: 'Cadeira Extensora',
    englishName: 'Leg Extension Machine',
    primaryMuscle: 'Pernas',
    secondaryMuscles: [],
    equipment: 'Máquina Cadeira Extensora',
    equipmentCategory: 'Máquina',
    machineSetup: 'Ajuste o encosto para que o eixo de rotação da máquina fique alinhado com seu joelho, e o rolo acolchoado logo acima do tornozelo.',
    difficulty: 'Iniciante',
    steps: [
      'Segure nas alças laterais para manter o quadril colado no assento.',
      'Estenda os joelhos até as pernas ficarem retas, contraindo forte o quadríceps por 1 segundo.',
      'Desça devagar controlando o retorno.'
    ],
    tips: [
      'Excelente máquina para isolar e definir a parte frontal da coxa (quadríceps).'
    ],
    breathing: 'Expire ao subir; inspire ao descer.',
    animationType: 'leg_extension',
    defaultSets: 4,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 50
  },
  {
    id: 'mesa-flexora',
    name: 'Mesa Flexora (Posteriores)',
    englishName: 'Lying Leg Curl',
    primaryMuscle: 'Pernas',
    secondaryMuscles: ['Panturrilhas', 'Glúteos'],
    equipment: 'Máquina Mesa Flexora',
    equipmentCategory: 'Máquina',
    machineSetup: 'Deite de barriga para baixo com os joelhos logo fora da borda do banco e o rolo apoiado atrás dos tornozelos.',
    difficulty: 'Iniciante',
    steps: [
      'Mantenha o quadril pressionado contra o banco o tempo todo.',
      'Flexione os joelhos trazendo o rolo em direção aos glúteos.',
      'Desça lentamente até quase estender totalmente as pernas.'
    ],
    tips: [
      'Evite levantar o bumbum do banco na hora de puxar o peso.'
    ],
    breathing: 'Expire ao puxar; inspire ao retornar.',
    animationType: 'leg_curl',
    defaultSets: 4,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 35
  },
  {
    id: 'afundo-halteres',
    name: 'Afundo / Passada com Halteres',
    englishName: 'Dumbbell Lunge',
    primaryMuscle: 'Pernas',
    secondaryMuscles: ['Glúteos', 'Panturrilhas'],
    equipment: 'Halteres',
    equipmentCategory: 'Halteres',
    machineSetup: 'Segure um halter em cada mão ao lado do corpo em um espaço livre.',
    difficulty: 'Intermediário',
    steps: [
      'Dê um passo largo à frente mantendo o tronco firme.',
      'Desça verticalmente até ambos os joelhos formarem aproximadamente 90°.',
      'Empurre pelo calcanhar da perna da frente para retornar.'
    ],
    tips: [
      'Mantenha o joelho da frente estável, sem deixá-lo cair para dentro.'
    ],
    breathing: 'Inspire descendo; expire subindo.',
    animationType: 'lunge',
    defaultSets: 3,
    defaultReps: 12,
    defaultRestSeconds: 75,
    defaultWeightKg: 14
  },

  // ===================== GLÚTEOS =====================
  {
    id: 'elevacao-pelvica-barra',
    name: 'Elevação Pélvica com Barra / Máquina',
    englishName: 'Barbell Hip Thrust',
    primaryMuscle: 'Glúteos',
    secondaryMuscles: ['Pernas'],
    equipment: 'Máquina Hip Thrust ou Banco + Barra com Protetor',
    equipmentCategory: 'Máquina',
    machineSetup: 'Apoie a parte inferior das escápulas no banco. Use almofada protetora na barra sobre o quadril.',
    difficulty: 'Intermediário',
    steps: [
      'Com os pés afastados na largura do quadril e joelhos a 90° no topo, empurre o quadril para cima.',
      'Contraia os glúteos ao máximo no ponto mais alto por 1 a 2 segundos.',
      'Desça controladamente mantendo o queixo levemente apontado para o peito.'
    ],
    tips: [
      'O exercício nº 1 para ativação máxima do glúteo máximo!'
    ],
    breathing: 'Expire forte ao subir o quadril; inspire ao descer.',
    animationType: 'hip_thrust',
    defaultSets: 4,
    defaultReps: 12,
    defaultRestSeconds: 75,
    defaultWeightKg: 80
  },
  {
    id: 'gluteo-coice-polia',
    name: 'Glúteo na Polia (Coice com Tornozeleira)',
    englishName: 'Cable Glute Kickback',
    primaryMuscle: 'Glúteos',
    secondaryMuscles: ['Pernas'],
    equipment: 'Polia Baixa + Tornozeleira',
    equipmentCategory: 'Polia / Cabo',
    machineSetup: 'Coloque a polia na posição mais baixa e prenda a tornozeleira no tornozelo.',
    difficulty: 'Iniciante',
    steps: [
      'Segure na estrutura da máquina e incline levemente o tronco à frente.',
      'Estenda a perna para trás contraindo o glúteo sem girar o quadril.',
      'Volte controladamente sem deixar o peso encostar na pilha.'
    ],
    tips: [
      'Não arqueie a lombar para jogar a perna mais alto — o movimento é do quadril.'
    ],
    breathing: 'Expire ao chutar para trás; inspire ao voltar.',
    animationType: 'glute_kickback',
    defaultSets: 3,
    defaultReps: 15,
    defaultRestSeconds: 60,
    defaultWeightKg: 15
  },
  {
    id: 'cadeira-abdutora',
    name: 'Cadeira Abdutora',
    englishName: 'Hip Abduction Machine',
    primaryMuscle: 'Glúteos',
    secondaryMuscles: [],
    equipment: 'Máquina Cadeira Abdutora',
    equipmentCategory: 'Máquina',
    machineSetup: 'Ajuste os apoios laterais para dentro (posição fechada). Apoie a lateral externa dos joelhos nos estofados.',
    difficulty: 'Iniciante',
    steps: [
      'Sente com a coluna ereta (ou levemente inclinada à frente para mais ênfase no glúteo médio).',
      'Empurre as pernas para fora abrindo ao máximo e segure 1 segundo.',
      'Feche devagar controlando o retorno.'
    ],
    tips: [
      'Trabalha muito bem o glúteo médio, dando estabilidade ao quadril.'
    ],
    breathing: 'Expire ao abrir; inspire ao fechar.',
    animationType: 'abductor_machine',
    defaultSets: 3,
    defaultReps: 15,
    defaultRestSeconds: 45,
    defaultWeightKg: 50
  },

  // ===================== PANTURRILHAS =====================
  {
    id: 'panturrilha-em-pe-maquina',
    name: 'Panturrilha em Pé na Máquina',
    englishName: 'Standing Calf Raise',
    primaryMuscle: 'Panturrilhas',
    secondaryMuscles: [],
    equipment: 'Máquina Panturrilha em Pé / Smith',
    equipmentCategory: 'Máquina',
    machineSetup: 'Apoie as almofadas nos ombros e coloque apenas a ponta dos pés (metatarso) no degrau.',
    difficulty: 'Iniciante',
    steps: [
      'Desça os calcanhares ao máximo sentindo alongar toda a panturrilha.',
      'Suba na ponta dos pés o mais alto possível e segure 1 segundo no topo.',
      'Desça devagar sem usar efeito mola.'
    ],
    tips: [
      'Amplitude completa e pausa no topo fazem toda diferença na panturrilha.'
    ],
    breathing: 'Expire ao subir; inspire ao descer.',
    animationType: 'calf_raise',
    defaultSets: 4,
    defaultReps: 15,
    defaultRestSeconds: 45,
    defaultWeightKg: 60
  },

  // ===================== CARDIO =====================
  {
    id: 'esteira-corrida-inclinada',
    name: 'Esteira — Caminhada Inclinada / Corrida',
    englishName: 'Treadmill Run / Incline Walk',
    primaryMuscle: 'Cardio',
    secondaryMuscles: ['Pernas', 'Glúteos', 'Panturrilhas'],
    equipment: 'Esteira Ergométrica',
    equipmentCategory: 'Cardio',
    machineSetup: 'Prenda o clipe de segurança na roupa. Para queima de gordura com baixo impacto, use inclinação 8% a 12% e velocidade 4.5–5.5 km/h.',
    difficulty: 'Iniciante',
    steps: [
      'Faça 3 minutos de aquecimento leve.',
      'Aumente a velocidade ou inclinação mantendo postura ereta sem segurar nos apoios laterais.',
      'Finalize com 3 minutos de desaquecimento lento.'
    ],
    tips: [
      'Evite segurar nos corrimãos durante a caminhada inclinada — isso reduz muito o gasto calórico.'
    ],
    breathing: 'Respiração ritmada e profunda pelo nariz e boca.',
    animationType: 'cardio_run',
    defaultSets: 1,
    defaultReps: 20,
    defaultRestSeconds: 60,
    defaultWeightKg: 0
  },
  {
    id: 'bike-ergometrica-hiit',
    name: 'Bicicleta Ergométrica / Spinning',
    englishName: 'Stationary Bike',
    primaryMuscle: 'Cardio',
    secondaryMuscles: ['Pernas', 'Glúteos'],
    equipment: 'Bicicleta Ergométrica / Spinning',
    equipmentCategory: 'Cardio',
    machineSetup: 'Ajuste o banco na altura do osso do quadril quando em pé ao lado da bike. No ponto mais baixo do pedal, o joelho deve ficar levemente flexionado.',
    difficulty: 'Iniciante',
    steps: [
      'Comece pedalando leve por 3 minutos para aquecer as articulações.',
      'Ajuste a resistência para manter cadência firme (70–90 RPM).',
      'Alterne tiros de 1 minuto forte com 1 minuto leve para HIIT, ou mantenha ritmo constante.'
    ],
    tips: [
      'Excelente opção de cardio sem impacto nos joelhos.'
    ],
    breathing: 'Mantenha ritmo constante de respiração acompanhando a cadência.',
    animationType: 'cardio_bike',
    defaultSets: 1,
    defaultReps: 20,
    defaultRestSeconds: 60,
    defaultWeightKg: 0
  },
  // ===================== EXTRAS COM GIF 3D (GARANTINDO 4-7 OPÇÕES POR GRUPO) =====================
  {
    id: 'remada-cavalinho',
    name: 'Remada Cavalinho',
    englishName: 'T-Bar Row',
    primaryMuscle: 'Costas',
    secondaryMuscles: ['Bíceps', 'Ombros'],
    equipment: 'Máquina Remada Cavalinho',
    equipmentCategory: 'Máquina',
    machineSetup: 'Apoie o peito firmemente no suporte (se houver) e mantenha os pés bem plantados na plataforma.',
    difficulty: 'Intermediário',
    steps: [
      'Segure as manoplas com pegada neutra ou pronada.',
      'Puxe a carga em direção ao peito fechando bem as escápulas.',
      'Controle o retorno sem perder a postura da coluna.'
    ],
    tips: ['Evite dar trancos com a lombar; foque em puxar pelos cotovelos.'],
    breathing: 'Expire ao puxar; inspire na volta.',
    animationType: 'barbell_row',
    defaultSets: 4,
    defaultReps: 10,
    defaultRestSeconds: 75,
    defaultWeightKg: 35
  },
  {
    id: 'pulldown-polia',
    name: 'Pulldown na Polia (Braços Estendidos)',
    englishName: 'Cable Straight Arm Pulldown',
    primaryMuscle: 'Costas',
    secondaryMuscles: ['Tríceps', 'Abdômen'],
    equipment: 'Polia Alta + Barra Reta ou Corda',
    equipmentCategory: 'Polia / Cabo',
    machineSetup: 'Ajuste a polia no topo, dê um passo atrás e incline levemente o tronco à frente.',
    difficulty: 'Iniciante',
    steps: [
      'Segure a barra com braços quase estendidos na altura da testa.',
      'Puxe em arco até a linha das coxas contraindo o grande dorsal.',
      'Retorne controladamente mantendo a tensão contínua.'
    ],
    tips: ['Mantenha os cotovelos travados em leve flexão para isolar as costas.'],
    breathing: 'Expire ao descer a barra; inspire ao retornar.',
    animationType: 'lat_pulldown',
    defaultSets: 3,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 25
  },
  {
    id: 'crucifixo-invertido-maquina',
    name: 'Crucifixo Invertido na Máquina',
    englishName: 'Reverse Pec Deck Fly',
    primaryMuscle: 'Ombros',
    secondaryMuscles: ['Costas'],
    equipment: 'Máquina Peck Deck Invertido',
    equipmentCategory: 'Máquina',
    machineSetup: 'Ajuste o banco para que as manoplas fiquem alinhadas aos ombros e apoie o peito no encosto.',
    difficulty: 'Iniciante',
    steps: [
      'Segure as manoplas com os braços à frente e cotovelos levemente flexionados.',
      'Abra os braços para trás focando no deltoide posterior.',
      'Retorne devagar sem deixar as placas baterem.'
    ],
    tips: ['Não encolha os ombros durante a abertura.'],
    breathing: 'Expire ao abrir; inspire ao fechar.',
    animationType: 'lateral_raise',
    defaultSets: 3,
    defaultReps: 15,
    defaultRestSeconds: 60,
    defaultWeightKg: 20
  },
  {
    id: 'face-pull-corda',
    name: 'Face Pull na Polia com Corda',
    englishName: 'Cable Face Pull',
    primaryMuscle: 'Ombros',
    secondaryMuscles: ['Costas'],
    equipment: 'Polia Alta + Corda',
    equipmentCategory: 'Polia / Cabo',
    machineSetup: 'Ajuste a polia na altura do rosto e dê dois passos para trás tensionando o cabo.',
    difficulty: 'Iniciante',
    steps: [
      'Segure a corda com pegada neutra e braços estendidos à frente.',
      'Puxe a corda em direção à testa abrindo os cotovelos e rotacionando os ombros.',
      'Segure 1 segundo na contração e retorne controladamente.'
    ],
    tips: ['Excelente para postura e saúde dos ombros.'],
    breathing: 'Expire ao puxar; inspire ao estender.',
    animationType: 'seated_row',
    defaultSets: 3,
    defaultReps: 15,
    defaultRestSeconds: 60,
    defaultWeightKg: 20
  },
  {
    id: 'rosca-scott-barra',
    name: 'Rosca Scott',
    englishName: 'Barbell Preacher Curl',
    primaryMuscle: 'Bíceps',
    secondaryMuscles: ['Antebraço'],
    equipment: 'Banco Scott + Barra W',
    equipmentCategory: 'Barra',
    machineSetup: 'Ajuste o assento para que as axilas fiquem confortavelmente encaixadas no topo do banco.',
    difficulty: 'Iniciante',
    steps: [
      'Apoie os braços no banco Scott segurando a barra W com palmas para cima.',
      'Flexione os cotovelos elevando a barra com controle total.',
      'Desça devagar quase até estender completamente os braços.'
    ],
    tips: ['Evite levantar os ombros do apoio ao subir a barra.'],
    breathing: 'Expire ao subir; inspire ao descer.',
    animationType: 'preacher_curl',
    defaultSets: 3,
    defaultReps: 10,
    defaultRestSeconds: 60,
    defaultWeightKg: 20
  },
  {
    id: 'rosca-polia-baixa',
    name: 'Rosca na Polia Baixa',
    englishName: 'Cable Bicep Curl',
    primaryMuscle: 'Bíceps',
    secondaryMuscles: ['Antebraço'],
    equipment: 'Polia Baixa + Barra Reta',
    equipmentCategory: 'Polia / Cabo',
    machineSetup: 'Conecte a barra na polia mais baixa e posicione-se com o tronco firme.',
    difficulty: 'Iniciante',
    steps: [
      'Segure a barra com palmas para cima mantendo os cotovelos junto ao tronco.',
      'Flexione os cotovelos trazendo a barra em direção aos ombros.',
      'Desça devagar aproveitando a tensão contínua do cabo.'
    ],
    tips: ['Não balance o tronco para impulsionar a carga.'],
    breathing: 'Expire na subida; inspire na descida.',
    animationType: 'bicep_curl',
    defaultSets: 3,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 25
  },
  {
    id: 'triceps-pulley-barra',
    name: 'Tríceps Pulley com Barra',
    englishName: 'Cable Tricep Pushdown',
    primaryMuscle: 'Tríceps',
    secondaryMuscles: ['Antebraço'],
    equipment: 'Polia Alta + Barra Reta / V',
    equipmentCategory: 'Polia / Cabo',
    machineSetup: 'Ajuste a polia no topo e encaixe os cotovelos ao lado das costelas.',
    difficulty: 'Iniciante',
    steps: [
      'Segure a barra com pegada pronada e antebraços paralelos ao chão.',
      'Empurre a barra para baixo até estender completamente os cotovelos.',
      'Retorne devagar até ~90° sem mover os ombros.'
    ],
    tips: ['Mantenha os punhos firmes e alinhados.'],
    breathing: 'Expire ao empurrar; inspire ao subir.',
    animationType: 'tricep_pushdown',
    defaultSets: 3,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 30
  },
  {
    id: 'triceps-banco',
    name: 'Tríceps no Banco (Mergulho)',
    englishName: 'Bench Tricep Dip',
    primaryMuscle: 'Tríceps',
    secondaryMuscles: ['Ombros', 'Peito'],
    equipment: 'Banco Reto (Peso Corporal)',
    equipmentCategory: 'Peso Corporal',
    machineSetup: 'Apoie as mãos firmes na borda do banco com os dedos voltados para frente.',
    difficulty: 'Iniciante',
    steps: [
      'Estenda as pernas à frente (ou flexione os joelhos para facilitar).',
      'Desça o quadril próximo ao banco flexionando os cotovelos até 90°.',
      'Empurre o banco para cima contraindo forte o tríceps.'
    ],
    tips: ['Mantenha as costas rentes ao banco para proteger os ombros.'],
    breathing: 'Inspire na descida; expire na subida.',
    animationType: 'tricep_dip',
    defaultSets: 3,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 0
  },
  {
    id: 'agachamento-smith',
    name: 'Agachamento no Smith',
    englishName: 'Smith Machine Squat',
    primaryMuscle: 'Pernas',
    secondaryMuscles: ['Glúteos', 'Abdômen'],
    equipment: 'Máquina Smith (Barra Guiada)',
    equipmentCategory: 'Máquina',
    machineSetup: 'Apoie a barra no trapézio, posicione os pés levemente à frente da linha da barra e destrave com segurança.',
    difficulty: 'Iniciante',
    steps: [
      'Desça controladamente até aproximadamente 90° nos joelhos.',
      'Mantenha os joelhos alinhados às pontas dos pés e a coluna neutra.',
      'Empurre a plataforma subindo de forma firme e controlada.'
    ],
    tips: ['Ótima opção guiada para focar nos quadríceps com segurança.'],
    breathing: 'Inspire ao descer; expire ao subir.',
    animationType: 'squat',
    defaultSets: 4,
    defaultReps: 10,
    defaultRestSeconds: 90,
    defaultWeightKg: 40
  },
  {
    id: 'cadeira-flexora',
    name: 'Cadeira Flexora',
    englishName: 'Seated Leg Curl',
    primaryMuscle: 'Pernas',
    secondaryMuscles: ['Glúteos', 'Panturrilhas'],
    equipment: 'Máquina Cadeira Flexora',
    equipmentCategory: 'Máquina',
    machineSetup: 'Trave bem o apoio sobre as coxas e alinhe o eixo da máquina com os joelhos.',
    difficulty: 'Iniciante',
    steps: [
      'Flexione os joelhos puxando o rolo para baixo e para trás.',
      'Segure 1 segundo na contração máxima dos posteriores.',
      'Retorne lentamente sem soltar a carga de uma vez.'
    ],
    tips: ['Mantenha as costas totalmente apoiadas no encosto.'],
    breathing: 'Expire ao flexionar; inspire ao estender.',
    animationType: 'leg_curl',
    defaultSets: 3,
    defaultReps: 12,
    defaultRestSeconds: 60,
    defaultWeightKg: 35
  },
  {
    id: 'stiff-halteres',
    name: 'Stiff com Halteres',
    englishName: 'Dumbbell Stiff Leg Deadlift',
    primaryMuscle: 'Glúteos',
    secondaryMuscles: ['Pernas', 'Costas'],
    equipment: 'Halteres',
    equipmentCategory: 'Halteres',
    machineSetup: 'Segure um halter em cada mão à frente das coxas com postura ereta e joelhos levemente destravados.',
    difficulty: 'Intermediário',
    steps: [
      'Empurre o quadril para trás descendo os halteres rente às pernas.',
      'Mantenha a coluna reta até sentir alongamento nos posteriores e glúteos.',
      'Suba contraindo glúteos até retornar à posição inicial.'
    ],
    tips: ['Não arredonde a lombar ao descer.'],
    breathing: 'Inspire na descida; expire na subida.',
    animationType: 'hip_thrust',
    defaultSets: 4,
    defaultReps: 10,
    defaultRestSeconds: 75,
    defaultWeightKg: 24
  },
  {
    id: 'afundo-bulgaro',
    name: 'Afundo Búlgaro',
    englishName: 'Bulgarian Split Squat',
    primaryMuscle: 'Glúteos',
    secondaryMuscles: ['Pernas'],
    equipment: 'Banco + Halteres',
    equipmentCategory: 'Halteres',
    machineSetup: 'Apoie o peito do pé de trás em um banco e dê um passo firme à frente para equilibrar a base.',
    difficulty: 'Intermediário',
    steps: [
      'Desça o quadril verticalmente mantendo o joelho da frente estável.',
      'Incline levemente o tronco à frente para aumentar a ativação do glúteo.',
      'Empurre o chão pelo calcanhar da frente para subir.'
    ],
    tips: ['Faça todas as repetições de um lado antes de trocar.'],
    breathing: 'Inspire descendo; expire subindo.',
    animationType: 'lunge',
    defaultSets: 3,
    defaultReps: 10,
    defaultRestSeconds: 75,
    defaultWeightKg: 16
  },
  {
    id: 'rotacao-russa',
    name: 'Abdominal Oblíquo (Rotação Russa)',
    englishName: 'Russian Twist',
    primaryMuscle: 'Abdômen',
    secondaryMuscles: [],
    equipment: 'Colchonete / Anilha',
    equipmentCategory: 'Peso Corporal',
    machineSetup: 'Sente-se no colchonete com o tronco levemente inclinado para trás e abdômen firme.',
    difficulty: 'Iniciante',
    steps: [
      'Gire o tronco de forma controlada para um lado e depois para o outro.',
      'Mantenha a coluna alinhada e o foco na contração dos oblíquos.'
    ],
    tips: ['Para aumentar a intensidade, tire os pés levemente do chão.'],
    breathing: 'Expire a cada rotação lateral.',
    animationType: 'crunch',
    defaultSets: 3,
    defaultReps: 20,
    defaultRestSeconds: 45,
    defaultWeightKg: 0
  },
  {
    id: 'panturrilha-sentada',
    name: 'Panturrilha Sentada (Sóleo)',
    englishName: 'Seated Calf Raise',
    primaryMuscle: 'Panturrilhas',
    secondaryMuscles: [],
    equipment: 'Máquina Panturrilha Sentada',
    equipmentCategory: 'Máquina',
    machineSetup: 'Apoie a ponta dos pés na base e encaixe o rolo confortavelmente sobre os joelhos.',
    difficulty: 'Iniciante',
    steps: [
      'Eleve os calcanhares ao máximo contraindo a panturrilha por 1 segundo.',
      'Desça lentamente alongando totalmente o tendão antes da próxima repetição.'
    ],
    tips: ['Amplitude completa gera muito mais resultado do que carga excessiva.'],
    breathing: 'Expire ao subir; inspire ao descer.',
    animationType: 'calf_raise',
    defaultSets: 4,
    defaultReps: 15,
    defaultRestSeconds: 45,
    defaultWeightKg: 30
  },
  ...EXPANDED_EXERCISES
];
