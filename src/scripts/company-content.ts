/**
 * Website copy taken from the Munywele Consulting Ltd company profile.
 * English follows the profile (typos corrected); Kiswahili is a translation
 * that should be reviewed by a fluent speaker before publishing.
 */

export const contact = {
  email: 'info@munywele.co.ke',
  phone: '+254 713 196 506',
  building: 'Richland Pointe',
  street: '260 Kamiti Road',
}

export const clients = [
  'University of Nairobi',
  'International Institute of Tropical Agriculture (IITA)',
  'Moi Education Centre',
  'Tata Chemicals',
]

export const partners = ["Africa's Talking", 'Advanta Africa Ltd', 'Infobip Kenya', 'Twilio']

type Text = { en: string; sw: string }
type Service = {
  slug: string
  title: Text
  summary: Text
  offerings: Text[]
}

const t = (en: string, sw: string): Text => ({ en, sw })

export const services: Service[] = [
  {
    slug: 'software-development',
    title: t('Software development', 'Uundaji wa programu'),
    summary: t(
      'Web, desktop and mobile applications, management information systems and websites built around how you work.',
      'Programu za wavuti, kompyuta na simu, mifumo ya taarifa za usimamizi na tovuti zinazoendana na jinsi unavyofanya kazi.',
    ),
    offerings: [
      t('Web application development', 'Programu za wavuti'),
      t('Android application development', 'Programu za Android'),
      t('iOS application development', 'Programu za iOS'),
      t('Desktop software development', 'Programu za kompyuta'),
      t('Management information system development', 'Mifumo ya taarifa za usimamizi'),
      t('Website design and development', 'Usanifu na uundaji wa tovuti'),
    ],
  },
  {
    slug: 'integration-and-messaging',
    title: t('Integration and messaging', 'Uunganishaji na ujumbe'),
    summary: t(
      'Connect your systems to payments, USSD, SMS, chatbots and large language models.',
      'Unganisha mifumo yako na malipo, USSD, SMS, roboti za mazungumzo na miundo mikubwa ya lugha.',
    ),
    offerings: [
      t('System integration', 'Uunganishaji wa mifumo'),
      t('Payment integration', 'Uunganishaji wa malipo'),
      t('USSD and SMS system development', 'Mifumo ya USSD na SMS'),
      t('Chatbot development', 'Roboti za mazungumzo (chatbot)'),
      t('Large language model integrations', 'Uunganishaji wa miundo mikubwa ya lugha'),
    ],
  },
  {
    slug: 'information-and-cyber-security',
    title: t('Information and cyber security', 'Usalama wa taarifa na mtandao'),
    summary: t(
      'Security controls chosen to reduce your business risk and protect you from threats.',
      'Vidhibiti vya usalama vinavyopunguza hatari kwa biashara yako na kukulinda dhidi ya vitisho.',
    ),
    offerings: [t('Information and cyber security services', 'Huduma za usalama wa taarifa na mtandao')],
  },
  {
    slug: 'devops-and-infrastructure',
    title: t('DevOps and infrastructure', 'DevOps na miundombinu'),
    summary: t(
      'Server setup and management, database design and maintenance, and DevOps practices.',
      'Usanidi na usimamizi wa seva, usanifu na utunzaji wa hifadhidata, na mbinu za DevOps.',
    ),
    offerings: [
      t('DevOps', 'DevOps'),
      t('Server setup and management', 'Usanidi na usimamizi wa seva'),
      t('Database design and maintenance', 'Usanifu na utunzaji wa hifadhidata'),
    ],
  },
  {
    slug: 'social-media-management',
    title: t('Social media management', 'Usimamizi wa mitandao ya kijamii'),
    summary: t(
      'We manage your social media presence so you can focus on your work.',
      'Tunasimamia uwepo wako kwenye mitandao ya kijamii ili uzingatie kazi yako.',
    ),
    offerings: [t('Social media management', 'Usimamizi wa mitandao ya kijamii')],
  },
]

export const about = {
  background: t(
    'Founded in 2020, Munywele Consulting Ltd believes great software solves great problems. From humble beginnings, our software development work has caught the attention of notable institutions.',
    'Ilianzishwa mwaka 2020. Munywele Consulting Ltd inaamini kuwa programu bora hutatua matatizo makubwa. Kutoka mwanzo mdogo, kazi yetu ya uundaji wa programu imevutia taasisi mashuhuri.',
  ),
  visionH: t('Vision', 'Maono'),
  vision: t(
    'To make technology an extension of the human condition by innovating and considering all possible alternatives to significantly enhance your productivity.',
    'Kuifanya teknolojia kuwa sehemu ya maisha ya binadamu kwa kubuni na kuzingatia njia zote mbadala ili kuongeza tija yako kwa kiasi kikubwa.',
  ),
  missionH: t('Mission', 'Dhamira'),
  mission: t(
    'To devote all our resources to ensuring that technology becomes a solution to your day-to-day activities by creating superior products and services.',
    'Kutumia rasilimali zetu zote kuhakikisha teknolojia inakuwa suluhisho la shughuli zako za kila siku kwa kuunda bidhaa na huduma bora.',
  ),
  valuesH: t('Our values', 'Maadili yetu'),
  values: t(
    'Quality, integrity, confidentiality, professionalism and innovativeness.',
    'Ubora, uadilifu, usiri, weledi na ubunifu.',
  ),
  methodH: t('How we work', 'Jinsi tunavyofanya kazi'),
  method: t(
    'Agile development is our default methodology. It takes an iterative and adaptive approach to maximise the value of the solution. It reduces the number of failures, and you see the solution regularly and can make suggestions as it grows instead of waiting until the project ends.',
    'Tunatumia mbinu ya Agile. Inafanya kazi kwa hatua na kubadilika ili kuongeza thamani ya suluhisho. Inapunguza idadi ya makosa, na unaona suluhisho mara kwa mara na kutoa maoni linapokua badala ya kusubiri hadi mradi uishe.',
  ),
  steps: t('Evaluate, define, scope, develop.', 'Kutathmini, kufafanua, kuweka mipaka, kuunda.'),
  securityH: t('Security statement', 'Taarifa ya usalama'),
  security: t(
    'Security is paramount to your business and ours. We strive to build in the relevant security controls to help reduce your business risk, and our cyber security services help protect your business from exposure to threats.',
    'Usalama ni muhimu sana kwa biashara yako na yetu. Tunajitahidi kujumuisha vidhibiti stahiki vya usalama ili kupunguza hatari kwa biashara yako, na huduma zetu za usalama wa mtandao husaidia kuilinda dhidi ya vitisho.',
  ),
  clientsH: t('Some of our esteemed clients', 'Baadhi ya wateja wetu'),
  partnersH: t('Our technical partners', 'Washirika wetu wa kiufundi'),
}

/**
 * Portfolio entries drafted from public repositories and their READMEs.
 * No client names or results are claimed: add them in the admin once cleared.
 */
export const projects = [
  {
    slug: 'fuelrod-sms-platform',
    title: t('FuelRod SMS platform', 'Jukwaa la SMS la FuelRod'),
    summary: t(
      'A messaging platform with client and administration portals, a REST API, a PHP client library, a gateway simulator and reporting.',
      'Jukwaa la ujumbe lenye tovuti za wateja na usimamizi, REST API, maktaba ya PHP, kiigaji cha lango la SMS na utoaji wa ripoti.',
    ),
    approach: t(
      'Clients send and follow their messages through a web portal, and an administration portal manages the service. The work also includes a PHP client for the messaging API, an SMS gateway simulator that sends delivery callbacks, a Python service that builds Excel reports from a queue, and Docker Compose deployment behind Caddy.',
      'Wateja hutuma na kufuatilia ujumbe wao kupitia tovuti, na tovuti ya usimamizi huendesha huduma. Kazi pia inajumuisha maktaba ya PHP ya API ya ujumbe, kiigaji cha lango la SMS kinachotuma taarifa za kufikishwa, huduma ya Python inayotengeneza ripoti za Excel, na usambazaji kwa Docker Compose nyuma ya Caddy.',
    ),
    services: ['integration-and-messaging', 'software-development'],
    url: 'https://www.fuelrod.co.ke',
  },
  {
    slug: 'open-source-php-packages',
    title: t('Open source PHP and Laravel packages', 'Vifurushi huria vya PHP na Laravel'),
    summary: t(
      'Reusable packages for Composer and Laravel: developer scripts, Artisan commands, health checks and mail transport.',
      'Vifurushi vinavyoweza kutumika tena vya Composer na Laravel: hati za wasanidi, amri za Artisan, ukaguzi wa afya na usafirishaji wa barua pepe.',
    ),
    approach: t(
      'Includes composer-scripts, artisan-toolkit, laravel-health-checker, windows-ext-ignorer and n8n-mailer-transport.',
      'Inajumuisha composer-scripts, artisan-toolkit, laravel-health-checker, windows-ext-ignorer na n8n-mailer-transport.',
    ),
    services: ['software-development'],
    url: 'https://github.com/masgeek',
  },
  {
    slug: 'devops-tooling',
    title: t('DevOps tooling', 'Zana za DevOps'),
    summary: t(
      'GitHub Actions for release tags and build numbers, a FrankenPHP base image for Laravel and PHP tooling for Windows.',
      'GitHub Actions za matoleo na namba za ujenzi, picha ya msingi ya FrankenPHP kwa Laravel na zana za PHP kwa Windows.',
    ),
    approach: t(
      'The GitHub Tag Action bumps semantic version tags and writes changelogs. The build number action gives mobile builds an increasing number. The base image runs Laravel with FrankenPHP, Supervisor, Horizon and the scheduler.',
      'GitHub Tag Action huongeza matoleo na kuandika kumbukumbu za mabadiliko. Hatua ya namba za ujenzi huzipa programu za simu namba inayoongezeka. Picha ya msingi huendesha Laravel kwa FrankenPHP, Supervisor, Horizon na kipanga ratiba.',
    ),
    services: ['devops-and-infrastructure'],
    url: 'https://github.com/marketplace/actions/github-tag',
  },
  {
    slug: 'payments-ussd-and-mobile',
    title: t('Payments, USSD and mobile', 'Malipo, USSD na simu'),
    summary: t(
      'M-Pesa integrations for web applications and WordPress, USSD tooling and mobile applications.',
      'Uunganishaji wa M-Pesa kwa programu za wavuti na WordPress, zana za USSD na programu za simu.',
    ),
    approach: t(
      'Includes an M-Pesa plugin for WordPress, a PHP library for the M-Pesa API, a USSD estimate tool and Android and Xamarin applications.',
      'Inajumuisha programu-jalizi ya M-Pesa ya WordPress, maktaba ya PHP ya API ya M-Pesa, zana ya makadirio ya USSD na programu za Android na Xamarin.',
    ),
    services: ['integration-and-messaging', 'software-development'],
    url: '',
  },
  {
    slug: 'school-fees-and-payments',
    title: t('School fees and payments', 'Karo za shule na malipo'),
    summary: t(
      'Systems that collect and process school fee payments and keep student balances up to date.',
      'Mifumo inayokusanya na kuchakata malipo ya karo na kusasisha salio za wanafunzi.',
    ),
    approach: t(
      'The work covers fee processing APIs, synchronisation of student and fee records, and mobile money payment handling.',
      'Kazi inajumuisha API za kuchakata karo, ulandanishaji wa rekodi za wanafunzi na karo, na ushughulikiaji wa malipo ya pesa kwa simu.',
    ),
    services: ['integration-and-messaging', 'software-development'],
    url: '',
  },
  {
    slug: 'retail-stock-and-payroll',
    title: t('Point of sale, stock and payroll', 'Mauzo, hifadhi ya bidhaa na mishahara'),
    summary: t(
      'Point of sale, stock management and payroll systems for day-to-day business operations.',
      'Mifumo ya mauzo, usimamizi wa bidhaa na mishahara kwa shughuli za kila siku za biashara.',
    ),
    approach: t(
      'Includes a point of sale system, stock management software and a payroll system.',
      'Inajumuisha mfumo wa mauzo, programu ya usimamizi wa bidhaa na mfumo wa mishahara.',
    ),
    services: ['software-development'],
    url: '',
  },
  {
    slug: 'organisation-management-systems',
    title: t('Organisation management systems', 'Mifumo ya usimamizi wa mashirika'),
    summary: t(
      'Management systems for parishes, committees, libraries, sponsorship programmes and online applications.',
      'Mifumo ya usimamizi kwa parokia, kamati, maktaba, programu za ufadhili na maombi ya mtandaoni.',
    ),
    approach: t(
      'Each system keeps the records and workflows of one kind of organisation in one place: parish data, committee management, library lending, sponsorships and application intake.',
      'Kila mfumo huweka rekodi na michakato ya aina moja ya shirika mahali pamoja: data za parokia, usimamizi wa kamati, ukopeshaji wa maktaba, ufadhili na upokeaji wa maombi.',
    ),
    services: ['software-development'],
    url: '',
  },
  {
    slug: 'logistics-warehouse-and-farm',
    title: t('Logistics, warehouse and farm management', 'Usafirishaji, ghala na usimamizi wa shamba'),
    summary: t(
      'Applications for logistics operations, warehouse expenses and farm management.',
      'Programu za shughuli za usafirishaji, gharama za ghala na usimamizi wa shamba.',
    ),
    approach: t(
      'Includes a logistics application, a warehouse expenses system and a farm manager with a companion Android app.',
      'Inajumuisha programu ya usafirishaji, mfumo wa gharama za ghala na programu ya usimamizi wa shamba yenye programu ya Android.',
    ),
    services: ['software-development'],
    url: '',
  },
]
