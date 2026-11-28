const en = {
  app: 'Hanuman Parcel Service', branch: 'Anantapur operations', signIn: 'Sign in with phone',
  createAccount: 'Request an account', tagline: 'Every pickup accounted for—from the first call to godown receipt.',
  authIntro: 'A simple, shared pickup desk for customers, drivers, pickup teams and branch operations.',
  authPoint1: 'Bookings stay visible to the right people', authPoint2: 'Know who is assigned and what happens next',
  authPoint3: 'English and తెలుగు, on mobile or desktop', ownerDemo: 'First local run: owner phone 9999999999. Development OTP is shown here; production uses SMS.',
  demoAccessInfo: 'Demo sign-in uses a preloaded phone number and its 6-digit code. No SMS is sent.',
  demoModeNotice: 'Customer demo only. Use sample information; registration is disabled.',
  phone: 'Phone number', fullName: 'Your name', accountType: 'I am a…', customer: 'Business customer',
  driver: 'Auto / driver', pickupStaff: 'Pickup worker', bookingStaff: 'Booking desk',
  godownStaff: 'Godown staff', supervisor: 'Supervisor', owner: 'Branch owner',
  businessName: 'Business / firm name', area: 'Pickup area / locality', landmark: 'Landmark',
  regularCustomer: 'Regular pickup customer', paymentType: 'Payment arrangement',
  paid: 'Paid', to_pay: 'To-pay', account: 'Monthly account', category: 'Customer priority',
  usualTime: 'Usual pickup time', averageBoxes: 'Usual boxes', notes: 'Notes for the team',
  chooseAccountType: 'Choose your account type', sendCode: 'Send verification code',
  codeSent: 'Enter the 6-digit code sent to your phone.',
  demoCodePrompt: 'Enter the 6-digit demo code listed for this phone number.', otpCode: '6-digit code',
  verifyContinue: 'Verify and continue', changePhone: 'Change phone number',
  approvalWait: 'Phone verified. Your request is with the branch owner for approval.',
  approvalHint: 'You can sign in as soon as your account has been approved.',
  localOtp: 'Development OTP', language: 'Language', english: 'English', telugu: 'తెలుగు',
  dashboard: 'Overview', bookings: 'Pickups', newBooking: 'New pickup', requests: 'Approvals',
  routes: 'Routes', customers: 'Customers', staff: 'Team', reports: 'Reports',
  notifications: 'Message log', logout: 'Sign out', welcome: 'Good to see you',
  dashboardSubtitle: 'A clear view of today’s pickup work.', todayBookings: 'Today’s bookings',
  newAssigned: 'New / assigned',   accepted: 'Accepted', onTheWay: 'On the way', picked: 'Picked up',
  notStarted: 'Pending pickups',
  received: 'At godown', pending: 'Still open', late: 'Late', missed: 'Exceptions',
  onTime: 'On time', ownerAttention: 'Needs your attention', attentionHint: 'Only late or exception pickups are shown here.',
  allClear: 'No exceptions need attention right now.', latest: 'Recent pickups',
  today: 'Today', allStatuses: 'All statuses', refresh: 'Refresh', search: 'Search booking, customer, area…',
  bookingId: 'Booking', firm: 'Customer / firm', boxes: 'Boxes', promised: 'Promised pickup',
  assignedTo: 'Pickup person', status: 'Status', location: 'Location', urgency: 'Priority',
  normal: 'Normal', urgent: 'Urgent', route: 'Route', selectCustomer: 'Choose a customer',
  pickupBy: 'Pickup required by', approxWeight: 'Approx. weight (kg)', destination: 'Destination (if known)',
  remarks: 'Instructions / remarks', createPickup: 'Register pickup', assignedPickup: 'Assigned to',
  chooseStaff: 'Choose pickup person', noRoute: 'No route', assign: 'Assign', accept: 'Accept pickup',
  startTrip: 'On the way', confirmPicked: 'Confirm pickup', receivedAtGodown: 'Godown received',
  reportIssue: 'Report issue', cancelPickup: 'Cancel pickup', viewMap: 'Map', history: 'History',
  actualBoxes: 'Boxes actually picked up', receivedBoxes: 'Boxes received at godown',
  mismatchNote: 'Explain the box-count difference', save: 'Save', cancel: 'Cancel',
  issueReason: 'Why was pickup missed?', issueNotes: 'Details (required for Other)',
  customer_unavailable: 'Customer unavailable', parcel_not_ready: 'Parcels not ready',
  vehicle_delayed: 'Vehicle delayed', staff_issue: 'Staff issue', location_issue: 'Location issue',
  rate_issue: 'Rate issue', customer_cancelled: 'Customer cancelled', other: 'Other',
  noPickups: 'No pickups yet', noPickupsHint: 'New requests will appear here as soon as they are registered.',
  followUp: 'Regular customers to follow up', followUpHint: 'Regular customers with no booking in the last 3 days.',
  noFollowUps: 'All regular customers are up to date.', lastPickup: 'Last pickup',
  noPriorPickup: 'No pickup history', lostFreight: 'Estimated missed freight (₹)',
  estimatedFreight: 'Estimated freight value (₹)', complaint: 'Customer complaint',
  correctiveAction: 'Corrective action',
  accountRequests: 'Account requests', approve: 'Approve', reject: 'Reject', noRequests: 'No requests waiting for approval.',
  registered: 'Registered', role: 'Role', payment: 'Payment', registration: 'Registration',
  routeCode: 'Route code', routeName: 'Route name', primaryStaff: 'Primary pickup staff',
  backupStaff: 'Backup pickup staff', createRoute: 'Add route', noRoutes: 'No routes created yet.',
  routeAssignments: 'Route assignments', customerMaster: 'Approved business customers',
  assignRoute: 'Assign route', saveAssignment: 'Save assignment', noCustomers: 'No approved customers yet.',
  teamMembers: 'Approved operations team', noStaff: 'No approved pickup staff available.',
  dailyReport: 'Daily report', monthlyReport: 'Monthly report', reportDate: 'Report date',
  reportHint: 'See pickup activity by customer for the selected period.',
  shopNameFilter: 'Filter by shop or customer name',
  customerActivity: 'Customer activity', regular: 'Regular customer',
  bookingCount: 'Pickups booked', boxesBooked: 'Boxes booked', boxesPicked: 'Boxes picked up',
  boxesReceived: 'Boxes received at godown', lastBookingInPeriod: 'Latest booking in period',
  lastBookingEver: 'Most recent booking', noBookingInPeriod: 'No booking in this period',
  yes: 'Yes', no: 'No', downloadCustomers: 'Download customer report (CSV)',
  downloadPickups: 'Download pickup details (CSV)', matchingCustomers: 'Customers shown',
  reportMonth: 'Month', completed: 'Completed', total: 'Total', topStaff: 'Staff performance',
  perDay: 'Day by day', noReportData: 'No bookings for this reporting period.',
  deliveryStatus: 'Notification delivery', noNotifications: 'No notification attempts recorded.',
  sent: 'Sent', failed: 'Failed', not_configured: 'Not configured', created: 'Queued in app',
  notificationHelp: 'WhatsApp is sent only after the official Meta Cloud API and approved templates are configured.',
  pickup: 'Pickup', justNow: 'Just now', event: 'Activity', actor: 'By',
  accountPending: 'Waiting for approval', accountRejected: 'This account was not approved. Contact the branch owner.',
  demoMessage: 'This booking is saved in the shared server database. WhatsApp is not configured.',
  notificationSent: 'Booking saved and WhatsApp accepted for delivery.',
  notificationFailed: 'Booking saved, but WhatsApp did not confirm delivery.',
  choose: 'Choose…', noStaffOption: 'Unassigned', showing: 'Showing', signInAgain: 'Please sign in again.',
  lateAt: 'Late since', dueSoon: 'Due within 30 minutes', niceWork: 'Keep every pickup moving.',
  open: 'Open', missedReason: 'Reason', onTimeRate: 'On-time pickup rate',
  pendingAccount: 'Pending review',
  activeDays: 'Active days', pickedBoxes: 'Boxes picked', staff: 'Staff', completedOn: 'Completed',
  reference: 'Booking reference', update: 'Update', errorTitle: 'Could not complete action',
  unexpected: 'Something went wrong. Please try again.', profileMissing: 'Please complete the required details.',
};

const te = {
  app: 'హనుమాన్ పార్సెల్ సర్వీస్', branch: 'అనంతపురం కార్యకలాపాలు',
  signIn: 'ఫోన్‌తో ప్రవేశించండి', createAccount: 'ఖాతా కోసం అభ్యర్థించండి',
  tagline: 'మొదటి అభ్యర్థన నుంచి గోడౌన్ స్వీకరణ వరకు ప్రతి పికప్ నమోదు అవుతుంది.',
  authIntro: 'వినియోగదారులు, డ్రైవర్లు, పికప్ సిబ్బంది, బ్రాంచ్ బృందం కోసం ఒకే పికప్ డెస్క్.',
  authPoint1: 'బుకింగ్‌లు సంబంధిత సిబ్బందికే కనిపిస్తాయి',
  authPoint2: 'ఎవరికి కేటాయించారో, తదుపరి చర్య ఏమిటో తెలుస్తుంది',
  authPoint3: 'మొబైల్ లేదా కంప్యూటర్‌లో English మరియు తెలుగు',
  ownerDemo: 'స్థానిక మొదటి రన్: యజమాని ఫోన్ 9999999999. అభివృద్ధి OTP ఇక్కడ కనిపిస్తుంది; ప్రొడక్షన్‌లో SMS ఉపయోగించాలి.',
  demoAccessInfo: 'డెమో ప్రవేశానికి ముందుగా ఇచ్చిన ఫోన్ నంబర్ మరియు దానికి సంబంధించిన 6 అంకెల కోడ్ ఉపయోగించండి. SMS పంపబడదు.',
  demoModeNotice: 'కస్టమర్ డెమో మాత్రమే. నమూనా సమాచారాన్ని ఉపయోగించండి; కొత్త ఖాతా నమోదు నిలిపివేయబడింది.',
  phone: 'ఫోన్ నంబర్', fullName: 'మీ పేరు', accountType: 'నేను…', customer: 'వ్యాపార కస్టమర్',
  driver: 'ఆటో / డ్రైవర్', pickupStaff: 'పికప్ కార్మికుడు', bookingStaff: 'బుకింగ్ డెస్క్',
  godownStaff: 'గోడౌన్ సిబ్బంది', supervisor: 'సూపర్‌వైజర్', owner: 'బ్రాంచ్ యజమాని',
  businessName: 'వ్యాపారం / సంస్థ పేరు', area: 'పికప్ ప్రాంతం / కాలనీ', landmark: 'గుర్తు',
  regularCustomer: 'నిత్య పికప్ కస్టమర్', paymentType: 'చెల్లింపు విధానం',
  paid: 'చెల్లించబడింది', to_pay: 'To-pay', account: 'నెలవారీ ఖాతా', category: 'కస్టమర్ ప్రాధాన్యత',
  usualTime: 'సాధారణ పికప్ సమయం', averageBoxes: 'సాధారణ పెట్టెలు', notes: 'సిబ్బందికి గమనికలు',
  chooseAccountType: 'ఖాతా రకాన్ని ఎంచుకోండి', sendCode: 'ధృవీకరణ కోడ్ పంపండి',
  codeSent: 'ఫోన్‌కు వచ్చిన 6 అంకెల కోడ్ నమోదు చేయండి.',
  demoCodePrompt: 'ఈ ఫోన్ నంబర్‌కు ఇచ్చిన 6 అంకెల డెమో కోడ్ నమోదు చేయండి.', otpCode: '6 అంకెల కోడ్',
  verifyContinue: 'ధృవీకరించి కొనసాగండి', changePhone: 'ఫోన్ నంబర్ మార్చండి',
  approvalWait: 'ఫోన్ ధృవీకరించబడింది. మీ అభ్యర్థన బ్రాంచ్ యజమాని ఆమోదం కోసం ఉంది.',
  approvalHint: 'ఖాతా ఆమోదం పొందిన తర్వాత ప్రవేశించవచ్చు.', localOtp: 'అభివృద్ధి OTP',
  language: 'భాష', english: 'English', telugu: 'తెలుగు', dashboard: 'సారాంశం',
  bookings: 'పికప్‌లు', newBooking: 'కొత్త పికప్', requests: 'ఆమోదాలు', routes: 'రూట్లు',
  customers: 'కస్టమర్లు', staff: 'సిబ్బంది', reports: 'నివేదికలు', notifications: 'సందేశాల వివరాలు',
  logout: 'బయటకు వెళ్లండి', welcome: 'స్వాగతం', dashboardSubtitle: 'ఈరోజు పికప్ పనుల స్పష్టమైన వివరాలు.',
  todayBookings: 'ఈరోజు బుకింగ్‌లు', newAssigned: 'కొత్తవి / కేటాయించినవి', accepted: 'అంగీకరించబడింది', onTheWay: 'మార్గంలో ఉన్నాయి',
  notStarted: 'పెండింగ్ పికప్‌లు',
  picked: 'పికప్ అయ్యాయి', received: 'గోడౌన్‌లో ఉన్నాయి', pending: 'పెండింగ్', late: 'ఆలస్యం',
  missed: 'సమస్యలు', onTime: 'సమయానికి', ownerAttention: 'మీ దృష్టి అవసరం',
  followUp: 'సంప్రదించాల్సిన నిత్య కస్టమర్లు', followUpHint: 'గత 3 రోజుల్లో బుకింగ్ చేయని నిత్య కస్టమర్లు.',
  noFollowUps: 'నిత్య కస్టమర్లందరూ తాజాగా ఉన్నారు.', lastPickup: 'చివరి పికప్',
  noPriorPickup: 'పికప్ చరిత్ర లేదు', lostFreight: 'అంచనా మిస్సైన ఫ్రైట్ (₹)',
  estimatedFreight: 'అంచనా ఫ్రైట్ విలువ (₹)', complaint: 'కస్టమర్ ఫిర్యాదు',
  correctiveAction: 'సరిదిద్దే చర్య',
  attentionHint: 'ఆలస్యమైన లేదా సమస్య ఉన్న పికప్‌లు మాత్రమే ఇక్కడ చూపబడతాయి.',
  allClear: 'ప్రస్తుతం దృష్టి అవసరమైన సమస్యలు లేవు.', latest: 'ఇటీవలి పికప్‌లు',
  today: 'ఈరోజు', allStatuses: 'అన్ని స్థితులు', refresh: 'రిఫ్రెష్',
  search: 'బుకింగ్, కస్టమర్, ప్రాంతం వెతకండి…', bookingId: 'బుకింగ్', firm: 'కస్టమర్ / సంస్థ',
  boxes: 'పెట్టెలు', promised: 'అనుకున్న పికప్ సమయం', assignedTo: 'పికప్ సిబ్బంది',
  status: 'స్థితి', location: 'ప్రాంతం', urgency: 'ప్రాధాన్యత', normal: 'సాధారణం',
  urgent: 'అత్యవసరం', route: 'రూట్', selectCustomer: 'కస్టమర్‌ను ఎంచుకోండి',
  pickupBy: 'పికప్ కావాల్సిన సమయం', approxWeight: 'సుమారు బరువు (కిలోలు)',
  destination: 'గమ్యం (తెలిస్తే)', remarks: 'సూచనలు / గమనికలు', createPickup: 'పికప్ నమోదు చేయండి',
  assignedPickup: 'కేటాయింపు', chooseStaff: 'పికప్ సిబ్బందిని ఎంచుకోండి',
  noRoute: 'రూట్ లేదు', assign: 'కేటాయించు', accept: 'పికప్ అంగీకరించు',
  startTrip: 'మార్గంలో ఉంది', confirmPicked: 'పికప్ నిర్ధారించు', receivedAtGodown: 'గోడౌన్‌లో స్వీకరించు',
  reportIssue: 'సమస్య నమోదు', cancelPickup: 'పికప్ రద్దు', viewMap: 'మ్యాప్', history: 'చరిత్ర',
  actualBoxes: 'నిజంగా పికప్ చేసిన పెట్టెలు', receivedBoxes: 'గోడౌన్‌లో స్వీకరించిన పెట్టెలు',
  mismatchNote: 'పెట్టెల తేడా వివరించండి', save: 'సేవ్ చేయండి', cancel: 'రద్దు',
  issueReason: 'పికప్ ఎందుకు కాలేదు?', issueNotes: 'వివరాలు (ఇతర కారణానికి తప్పనిసరి)',
  customer_unavailable: 'కస్టమర్ అందుబాటులో లేరు', parcel_not_ready: 'పార్సెల్లు సిద్ధంగా లేవు',
  vehicle_delayed: 'వాహనం ఆలస్యమైంది', staff_issue: 'సిబ్బంది సమస్య', location_issue: 'ప్రాంతం సమస్య',
  rate_issue: 'ధర సమస్య', customer_cancelled: 'కస్టమర్ రద్దు చేశారు', other: 'ఇతర కారణం',
  noPickups: 'పికప్‌లు లేవు', noPickupsHint: 'కొత్త అభ్యర్థనలు నమోదు అయిన వెంటనే ఇక్కడ కనిపిస్తాయి.',
  accountRequests: 'ఖాతా అభ్యర్థనలు', approve: 'ఆమోదించు', reject: 'తిరస్కరించు',
  noRequests: 'ఆమోదం కోసం అభ్యర్థనలు లేవు.', registered: 'నమోదు', role: 'పాత్ర',
  payment: 'చెల్లింపు', registration: 'నమోదు', routeCode: 'రూట్ కోడ్',
  routeName: 'రూట్ పేరు', primaryStaff: 'ప్రధాన పికప్ సిబ్బంది',
  backupStaff: 'ప్రత్యామ్నాయ పికప్ సిబ్బంది', createRoute: 'రూట్ జోడించండి',
  noRoutes: 'రూట్లు ఇంకా సృష్టించలేదు.', routeAssignments: 'రూట్ కేటాయింపులు',
  customerMaster: 'ఆమోదించిన వ్యాపార కస్టమర్లు', assignRoute: 'రూట్ కేటాయించండి',
  saveAssignment: 'కేటాయింపు సేవ్ చేయండి', noCustomers: 'ఆమోదించిన కస్టమర్లు లేరు.',
  teamMembers: 'ఆమోదించిన కార్యకలాపాల సిబ్బంది', noStaff: 'ఆమోదించిన పికప్ సిబ్బంది లేరు.',
  dailyReport: 'రోజువారీ నివేదిక', monthlyReport: 'నెలవారీ నివేదిక', reportDate: 'నివేదిక తేదీ',
  reportHint: 'ఎంచుకున్న కాలానికి కస్టమర్ వారీగా పికప్ వివరాలు చూడండి.',
  shopNameFilter: 'షాప్ లేదా కస్టమర్ పేరు ద్వారా వడపోత',
  customerActivity: 'కస్టమర్ కార్యకలాపాలు', regular: 'నిత్య కస్టమర్',
  bookingCount: 'బుక్ చేసిన పికప్‌లు', boxesBooked: 'బుక్ చేసిన పెట్టెలు',
  boxesPicked: 'పికప్ చేసిన పెట్టెలు', boxesReceived: 'గోడౌన్‌లో అందిన పెట్టెలు',
  lastBookingInPeriod: 'ఈ కాలంలో చివరి బుకింగ్', lastBookingEver: 'ఇటీవలి బుకింగ్',
  noBookingInPeriod: 'ఈ కాలంలో బుకింగ్ లేదు', yes: 'అవును', no: 'కాదు',
  downloadCustomers: 'కస్టమర్ నివేదిక డౌన్‌లోడ్ (CSV)',
  downloadPickups: 'పికప్ వివరాలు డౌన్‌లోడ్ (CSV)', matchingCustomers: 'చూపిస్తున్న కస్టమర్లు',
  reportMonth: 'నెల', completed: 'పూర్తయినవి', total: 'మొత్తం', topStaff: 'సిబ్బంది పనితీరు',
  perDay: 'రోజువారీ వివరాలు', noReportData: 'ఈ కాలానికి బుకింగ్‌లు లేవు.',
  deliveryStatus: 'సందేశం పంపిన స్థితి', noNotifications: 'సందేశ ప్రయత్నాల వివరాలు లేవు.',
  sent: 'పంపబడింది', failed: 'విఫలమైంది', not_configured: 'సెటప్ కాలేదు', created: 'యాప్‌లో నమోదు',
  notificationHelp: 'అధికారిక Meta Cloud API మరియు ఆమోదించిన టెంప్లేట్‌లు సెటప్ చేసిన తర్వాతే WhatsApp పంపబడుతుంది.',
  pickup: 'పికప్', justNow: 'ఇప్పుడే', event: 'చర్య', actor: 'చేసినవారు',
  accountPending: 'ఆమోదం కోసం వేచి ఉంది', accountRejected: 'ఖాతా ఆమోదం కాలేదు. బ్రాంచ్ యజమానిని సంప్రదించండి.',
  demoMessage: 'ఈ బుకింగ్ షేర్ చేసిన సర్వర్ డేటాబేస్‌లో సేవ్ అయింది. WhatsApp సెటప్ కాలేదు.',
  notificationSent: 'బుకింగ్ సేవ్ అయింది; WhatsApp పంపడానికి Meta స్వీకరించింది.',
  notificationFailed: 'బుకింగ్ సేవ్ అయింది, కానీ WhatsApp పంపినట్లు నిర్ధారణ కాలేదు.',
  choose: 'ఎంచుకోండి…', noStaffOption: 'కేటాయించలేదు', showing: 'చూపిస్తున్నవి',
  signInAgain: 'మళ్లీ ప్రవేశించండి.', lateAt: 'ఆలస్యం ప్రారంభం', dueSoon: '30 నిమిషాల్లో గడువు',
  niceWork: 'ప్రతి పికప్ ముందుకు సాగాలి.', open: 'పెండింగ్', missedReason: 'కారణం',
  onTimeRate: 'సమయానికి పికప్ శాతం', pendingAccount: 'ఆమోదం కోసం పెండింగ్', activeDays: 'పనిచేసిన రోజులు', pickedBoxes: 'పికప్ పెట్టెలు',
  completedOn: 'పూర్తయింది', reference: 'బుకింగ్ నంబర్', update: 'మార్చు',
  errorTitle: 'చర్య పూర్తి కాలేదు', unexpected: 'సమస్య వచ్చింది. మళ్లీ ప్రయత్నించండి.',
  profileMissing: 'అవసరమైన వివరాలు పూర్తి చేయండి.',
};

const roleOptions = ['customer', 'driver', 'pickup_staff', 'booking_staff', 'godown_staff', 'supervisor'];
const roleTranslationKey = {
  owner: 'owner', supervisor: 'supervisor', booking_staff: 'bookingStaff',
  driver: 'driver', pickup_staff: 'pickupStaff', godown_staff: 'godownStaff', customer: 'customer',
};
const statusNames = {
  new: 'newAssigned', assigned: 'newAssigned', accepted: 'accepted', on_the_way: 'onTheWay',
  picked_up: 'picked', godown_received: 'received', not_picked: 'missed',
  customer_cancelled: 'customer_cancelled', parcel_not_ready: 'parcel_not_ready',
  vehicle_issue: 'vehicle_delayed', rate_issue: 'rate_issue', wrong_location: 'location_issue',
  other_issue: 'other', pending: 'pendingAccount', approved: 'approve', rejected: 'reject',
};
const navByRole = {
  customer: ['dashboard', 'bookings', 'newBooking'],
  driver: ['dashboard', 'bookings'],
  pickup_staff: ['dashboard', 'bookings'],
  godown_staff: ['dashboard', 'bookings'],
  booking_staff: ['dashboard', 'bookings', 'newBooking', 'customers', 'routes', 'staff'],
  supervisor: ['dashboard', 'bookings', 'newBooking', 'requests', 'routes', 'customers', 'staff', 'reports', 'notifications'],
  owner: ['dashboard', 'bookings', 'newBooking', 'requests', 'routes', 'customers', 'staff', 'reports', 'notifications'],
};
const icons = {
  dashboard: '◫', bookings: '▣', newBooking: '+', requests: '✓', routes: '⌁',
  customers: '♙', staff: '♧', reports: '▤', notifications: '◉',
};
const state = {
  lang: localStorage.getItem('hanumann_language') || 'en',
  demoMode: false,
  user: null, page: 'dashboard', dashboard: null, pickups: [], requests: [],
  staff: [], customers: [], routes: [], report: null, notifications: [], filter: 'today',
  search: '', reportShop: '', authMode: 'login', authRole: 'customer', challengeId: null,
  phone: '', otp: '', devCode: null, registrationPending: false,
  authDraft: null,
};

let toastTimer;
const t = (key) => (state.lang === 'te' ? te[key] || en[key] : en[key]) || key;
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char]));
const roleLabel = (role) => t(roleTranslationKey[role] || 'staff');
const statusLabel = (status) => t(statusNames[status] || status);
const formattedDate = (value, includeTime = true) => {
  if (!value) return '—';
  return new Intl.DateTimeFormat(state.lang === 'te' ? 'te-IN' : 'en-IN', {
    day: 'numeric', month: 'short', hour: includeTime ? 'numeric' : undefined,
    minute: includeTime ? '2-digit' : undefined,
  }).format(new Date(value));
};
const localInputTime = (date) => {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};
const todayInIndia = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
};

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
    body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && state.user) {
      state.user = null;
      state.page = 'dashboard';
      render();
    }
    throw new Error(result.error?.message || t('unexpected'));
  }
  return result;
}

function toast(message, type = '') {
  const element = document.getElementById('toast');
  element.textContent = message;
  element.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { element.className = 'toast'; }, 3600);
}

function languageSwitch() {
  return `<div class="language-switch" role="group" aria-label="${t('language')}">
    <button class="${state.lang === 'en' ? 'active' : ''}" data-action="language" data-lang="en">EN</button>
    <button class="${state.lang === 'te' ? 'active' : ''}" data-action="language" data-lang="te">తెలుగు</button>
  </div>`;
}

function preserveAuthDraft() {
  const form = document.getElementById('auth-form');
  if (!form) return;
  state.authDraft = formValues(form);
  state.authDraft.regularCustomer = Boolean(form.elements.regularCustomer?.checked);
  state.phone = state.authDraft.phone || state.phone;
}

function restoreAuthDraft() {
  if (!state.authDraft) return;
  const form = document.getElementById('auth-form');
  if (!form) return;
  for (const [name, value] of Object.entries(state.authDraft)) {
    const control = form.elements.namedItem(name);
    if (!control) continue;
    if (control instanceof RadioNodeList) continue;
    if (control.type === 'checkbox') control.checked = Boolean(value);
    else control.value = value;
  }
}

function renderAuth() {
  document.documentElement.lang = state.lang;
  const registration = !state.demoMode && state.authMode === 'register';
  const fields = registration ? `
    <div class="field-grid">
      <div class="field wide"><label for="full-name">${t('fullName')}</label><input id="full-name" name="name" required autocomplete="name" value=""></div>
      <div class="field wide"><label for="account-role">${t('accountType')}</label>
        <select id="account-role" name="role">${roleOptions.map((role) => `<option value="${role}" ${role === state.authRole ? 'selected' : ''}>${t(roleTranslationKey[role])}</option>`).join('')}</select>
      </div>
      <div id="customer-fields" class="${state.authRole === 'customer' ? 'field-grid wide' : 'wide'}">
        ${state.authRole === 'customer' ? `
        <div class="field wide"><label for="firm-name">${t('businessName')}</label><input id="firm-name" name="firmName" required></div>
        <div class="field"><label for="area">${t('area')}</label><input id="area" name="area" required></div>
        <div class="field"><label for="landmark">${t('landmark')}</label><input id="landmark" name="landmark"></div>
        <div class="field"><label for="payment-type">${t('paymentType')}</label>
          <select id="payment-type" name="paymentType"><option value="paid">${t('paid')}</option><option value="to_pay">${t('to_pay')}</option><option value="account">${t('account')}</option></select>
        </div>
        <div class="field"><label for="category">${t('category')}</label>
          <select id="category" name="category"><option>A</option><option>B</option><option selected>C</option></select>
        </div>
        <div class="field"><label for="usual-time">${t('usualTime')}</label><input id="usual-time" name="usualPickupTime" type="time"></div>
        <div class="field"><label for="average-boxes">${t('averageBoxes')}</label><input id="average-boxes" name="averageBoxes" type="number" min="0"></div>
        <label class="checkline wide"><input name="regularCustomer" type="checkbox">${t('regularCustomer')}</label>
        <div class="field wide"><label for="notes">${t('notes')}</label><textarea id="notes" name="notes"></textarea></div>` : ''}
      </div>
    </div>` : '';

  document.getElementById('app').innerHTML = `
    <div class="auth-shell">
      <section class="auth-side">
        <div class="brand-mark"><span class="brand-icon">↗</span><span>${t('app')}</span></div>
        <div>
          <h1>${t('tagline')}</h1>
          <p>${t('authIntro')}</p>
          <ul class="auth-points"><li>${t('authPoint1')}</li><li>${t('authPoint2')}</li><li>${t('authPoint3')}</li></ul>
        </div>
        <div class="auth-note">ANANTAPUR · ${t('authPoint3')}<br>${state.demoMode ? t('demoAccessInfo') : t('ownerDemo')}</div>
      </section>
      <section class="auth-content">
        <div class="auth-card">
          <div class="auth-language">${languageSwitch()}</div>
          <h2>${state.registrationPending ? t('accountPending') : registration ? t('createAccount') : t('signIn')}</h2>
          <p>${state.registrationPending ? t('approvalHint') : registration ? t('chooseAccountType') : t('authIntro')}</p>
          ${state.demoMode ? `<div class="code-box">${t('demoModeNotice')}</div>` : ''}
          ${state.registrationPending ? `<div class="code-box">${t('approvalWait')}</div>
            <button class="switch-link" data-action="auth-mode" data-mode="login">${t('signIn')}</button>` : `
          ${state.demoMode ? '' : `<div class="auth-modes">
            <button class="${!registration ? 'active' : ''}" data-action="auth-mode" data-mode="login">${t('signIn')}</button>
            <button class="${registration ? 'active' : ''}" data-action="auth-mode" data-mode="register">${t('createAccount')}</button>
          </div>`}
          ${state.challengeId ? `
            <p>${t(state.demoMode ? 'demoCodePrompt' : 'codeSent')}</p>
            <form id="otp-form">
              <div class="field"><label for="otp">${t('otpCode')}</label><input id="otp" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required autofocus></div>
              ${state.devCode ? `<div class="code-box">${t('localOtp')}: <b>${esc(state.devCode)}</b></div>` : ''}
              <button class="btn primary full space-top-xl" type="submit">${t('verifyContinue')}</button>
            </form>
            <button class="switch-link" data-action="change-phone">${t('changePhone')}</button>
          ` : `
            <form id="auth-form">
              <div class="${registration ? 'field-grid' : ''}">
                <div class="field ${registration ? 'wide' : ''}">
                  <label for="phone">${t('phone')}</label>
                  <input id="phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="10 digit phone number" value="${esc(state.phone)}" required>
                </div>
                ${registration ? fields : ''}
              </div>
              <button class="btn primary full space-top-lg" type="submit">${t('sendCode')}</button>
            </form>
          `}`}
        </div>
      </section>
    </div>`;
  restoreAuthDraft();
}

function navButton(name, mobile = false) {
  return `<button class="${mobile ? '' : 'nav-btn'} ${state.page === name ? 'active' : ''}" data-action="navigate" data-page="${name}" aria-current="${state.page === name ? 'page' : 'false'}">
    <span class="nav-icon">${icons[name] || '•'}</span><span>${t(name)}</span>
  </button>`;
}

function renderShell() {
  const allowed = navByRole[state.user.role] || ['dashboard'];
  const mobile = allowed;
  document.documentElement.lang = state.lang;
  const content = renderPage();
  document.getElementById('app').innerHTML = `
    <div class="shell">
      <header class="topbar">
        <div class="top-brand"><span class="brand-icon">↗</span><div><b>${t('app')}</b><small>${t('branch')}</small></div></div>
        <div class="top-actions">${languageSwitch()}
          <div class="user-chip"><span class="avatar">${esc((state.user.name || '?').slice(0, 1).toUpperCase())}</span>
            <span><b>${esc(state.user.name)}</b><small>${roleLabel(state.user.role)}</small></span></div>
          <button class="btn small" data-action="logout">${t('logout')}</button>
        </div>
      </header>
      <div class="layout">
        <nav class="sidebar" aria-label="Main navigation"><div class="nav-label">${t('app')}</div>${allowed.map((name) => navButton(name)).join('')}</nav>
        <main class="main-content">${content}</main>
      </div>
      <nav class="mobile-nav" aria-label="Mobile navigation">${mobile.map((name) => navButton(name, true)).join('')}</nav>
    </div>`;
}

function heading(title, description = '', action = '') {
  return `<div class="page-heading"><div><h1>${title}</h1>${description ? `<p>${description}</p>` : ''}</div>${action}</div>`;
}

function metric(label, value, tone = '', note = '') {
  return `<div class="metric ${tone}"><div class="metric-label">${label}</div><div class="metric-value">${value ?? '—'}</div>${note ? `<div class="metric-note">${note}</div>` : ''}</div>`;
}

function statusPill(status) {
  return `<span class="status ${esc(status)}">${esc(statusLabel(status))}</span>`;
}

function isLate(pickup) {
  return ['new', 'assigned', 'accepted', 'on_the_way', 'picked_up'].includes(pickup.status)
    && Date.parse(pickup.promisedAt) < Date.now();
}

function pickupCard(pickup) {
  const late = isLate(pickup);
  const mapQuery = encodeURIComponent([pickup.area, pickup.landmark].filter(Boolean).join(', '));
  const user = state.user;
  const actions = [];
  if ((user.role === 'driver' || user.role === 'pickup_staff')
      && pickup.assignedStaffId === user.id && ['new', 'assigned'].includes(pickup.status)) {
    actions.push(`<button class="btn soft small" data-action="pickup-accept" data-id="${esc(pickup.id)}">${t('accept')}</button>`);
  } else if ((user.role === 'driver' || user.role === 'pickup_staff') && pickup.status === 'new' && !pickup.assignedStaffId) {
    actions.push(`<button class="btn soft small" data-action="pickup-accept" data-id="${esc(pickup.id)}">${t('accept')}</button>`);
  }
  if (pickup.assignedStaffId === user.id && pickup.status === 'accepted') {
    actions.push(`<button class="btn warn small" data-action="pickup-way" data-id="${esc(pickup.id)}">${t('startTrip')}</button>`);
  }
  if (pickup.assignedStaffId === user.id && pickup.status === 'on_the_way') {
    actions.push(`<button class="btn primary small" data-action="pickup-done" data-id="${esc(pickup.id)}">${t('confirmPicked')}</button>`);
  }
  if (pickup.status === 'picked_up' && ['godown_staff', 'owner', 'supervisor'].includes(user.role)) {
    actions.push(`<button class="btn soft small" data-action="pickup-godown" data-id="${esc(pickup.id)}">${t('receivedAtGodown')}</button>`);
  }
  if (pickup.status === 'new' || pickup.status === 'assigned') {
    if (user.role === 'owner' || user.role === 'supervisor') {
      actions.push(`<span class="inline-form"><select data-assign-select="${esc(pickup.id)}"><option value="">${t('chooseStaff')}</option>${staffOptions(pickup.assignedStaffId)}</select><button class="btn small" data-action="assign" data-id="${esc(pickup.id)}">${t('assign')}</button></span>`);
    }
    if (user.role === 'customer' && pickup.customerId === user.id) {
      actions.push(`<button class="btn danger small" data-action="pickup-cancel" data-id="${esc(pickup.id)}">${t('cancelPickup')}</button>`);
    }
  }
  if (['driver', 'pickup_staff', 'supervisor', 'owner', 'booking_staff'].includes(user.role)
      && ['new', 'assigned', 'accepted', 'on_the_way'].includes(pickup.status)
      && (pickup.assignedStaffId === user.id || ['supervisor', 'owner', 'booking_staff'].includes(user.role))) {
    actions.push(`<button class="btn danger small" data-action="pickup-issue" data-id="${esc(pickup.id)}">${t('reportIssue')}</button>`);
  }
  if (pickup.status === 'picked_up' || pickup.status === 'godown_received' || pickup.status.startsWith('not_') || pickup.status.endsWith('_issue') || pickup.status === 'customer_cancelled' || pickup.status === 'parcel_not_ready') {
    actions.push(`<button class="btn small" data-action="history" data-id="${esc(pickup.id)}">${t('history')}</button>`);
  }
  if (['owner', 'supervisor', 'booking_staff', 'godown_staff', 'driver', 'pickup_staff'].includes(user.role)) {
    actions.push(`<a class="btn small" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${mapQuery}">${t('viewMap')}</a>`);
  }
  const dueText = late
    ? `<span class="status not_picked">${t('lateAt')} ${formattedDate(pickup.promisedAt)}</span>`
    : ['new', 'assigned', 'accepted', 'on_the_way'].includes(pickup.status)
      && Date.parse(pickup.promisedAt) - Date.now() <= 30 * 60 * 1000
      ? `<span class="status urgent">${t('dueSoon')}</span>` : '';
  return `<article class="record ${pickup.urgency === 'urgent' ? 'urgent' : ''} ${late ? 'late' : ''}">
    <div class="record-head"><div><span class="record-code">${esc(pickup.bookingId)}</span><h3>${esc(pickup.firmName || pickup.customerName)}</h3></div>
      <div class="actions">${statusPill(pickup.status)} ${pickup.urgency === 'urgent' ? `<span class="status urgent">${t('urgent')}</span>` : ''}</div>
    </div>
    <div class="record-meta">
      <span>▣ ${pickup.boxes} ${t('boxes')}</span><span>⌖ ${esc(pickup.area)}${pickup.landmark ? ` · ${esc(pickup.landmark)}` : ''}</span>
      <span>◷ ${formattedDate(pickup.promisedAt)}</span>
      ${pickup.assignedStaffName ? `<span>♧ ${esc(pickup.assignedStaffName)}</span>` : ''}
      ${pickup.customerPhone && user.role !== 'customer' ? `<span>☎ ${esc(pickup.customerPhone)}</span>` : ''}
      ${pickup.status === 'picked_up' || pickup.status === 'godown_received' ? `<span>${t('actualBoxes')}: ${pickup.actualBoxes ?? '—'}</span>` : ''}
      ${pickup.status === 'godown_received' ? `<span>${t('receivedBoxes')}: ${pickup.receivedBoxes}</span>` : ''}
      ${pickup.issueReason ? `<span>${t('missedReason')}: ${esc(t(pickup.issueReason) || pickup.issueReason)}</span>` : ''}
    </div>
    ${dueText ? `<div class="actions">${dueText}</div>` : ''}
    ${pickup.remarks ? `<p class="field-hint">${esc(pickup.remarks)}</p>` : ''}
    ${pickup.complaint ? `<p class="field-hint">${t('complaint')}: ${esc(pickup.complaint)}</p>` : ''}
    ${pickup.correctiveAction ? `<p class="field-hint">${t('correctiveAction')}: ${esc(pickup.correctiveAction)}</p>` : ''}
    ${actions.length ? `<div class="record-actions">${actions.join('')}</div>` : ''}
  </article>`;
}

function staffOptions(selected = '') {
  const available = state.staff.filter((staff) => ['driver', 'pickup_staff'].includes(staff.role));
  return `<option value="">${t('noStaffOption')}</option>${available.map((staff) => `<option value="${esc(staff.id)}" ${staff.id === selected ? 'selected' : ''}>${esc(staff.name)} · ${roleLabel(staff.role)}</option>`).join('')}`;
}

function dashboardPage() {
  const user = state.user;
  const dashboard = state.dashboard || { metrics: {} };
  const m = dashboard.metrics;
  const actions = `<button class="btn" data-action="refresh">${t('refresh')}</button>`;
  const kpis = user.role === 'owner'
    ? [
      metric(t('todayBookings'), m.total || 0), metric(t('completed'), m.pickedUp || 0, 'green'),
      metric(t('pending'), m.pending || 0, 'amber'),
      metric(t('late'), m.late || 0, m.late ? 'red' : 'green'),
      metric(t('missed'), m.missed || 0, m.missed ? 'red' : ''),
      metric(t('onTimeRate'), m.onTimeRate == null ? '—' : `${m.onTimeRate}%`, 'green'),
    ]
    : [
      metric(t('todayBookings'), m.total || 0), metric(t('newAssigned'), m.new || 0, 'amber'),
      metric(t('onTheWay'), m.onTheWay || 0, 'amber'), metric(t('picked'), m.pickedUp || 0, 'green'),
    ];
  const attention = (dashboard.attention || []).map((pickup) => `
    <div class="exception-card ${isLate(pickup) ? 'late' : ''}"><div>
      <b>${esc(pickup.bookingId)} · ${esc(pickup.firmName || pickup.customerName)}</b>
      <p>${isLate(pickup) ? `${t('lateAt')} ${formattedDate(pickup.promisedAt)}` : `${t('missedReason')}: ${esc(statusLabel(pickup.status))}`}</p>
    </div>${statusPill(pickup.status)}</div>`).join('');
  const picks = (state.pickups || []).slice(0, 5).map(pickupCard).join('');
  const ownerAttention = user.role === 'owner' ? `<section class="card">
    <div class="section-title"><h2>${t('ownerAttention')}</h2><small>${t('attentionHint')}</small></div>
    <div class="exception-list">${attention || `<div class="empty">${t('allClear')}</div>`}</div>
  </section>` : '';
  const followUps = user.role === 'owner' ? `<section class="card">
    <div class="section-title"><h2>${t('followUp')}</h2><small>${t('followUpHint')}</small></div>
    <div class="exception-list">${(dashboard.followUps || []).map((customer) => `<div class="exception-card">
      <div><b>${esc(customer.firmName || customer.name)}</b><p>${esc(customer.area)} · ${esc(customer.phone)}
        ${customer.lastPickupAt ? ` · ${t('lastPickup')}: ${formattedDate(customer.lastPickupAt, false)}` : ` · ${t('noPriorPickup')}`}</p></div>
      <button class="btn small" data-action="followup-booking" data-id="${esc(customer.id)}">${t('newBooking')}</button>
    </div>`).join('') || `<div class="empty">${t('noFollowUps')}</div>`}</div>
  </section>` : '';
  return `${heading(`${t('welcome')}, ${esc(user.name.split(' ')[0])}`, t('dashboardSubtitle'), actions)}
    <div class="metric-grid">${kpis.join('')}</div>
    ${ownerAttention}
    ${followUps}
    <div class="section-title"><h2>${t('latest')}</h2><button class="btn small" data-action="navigate" data-page="bookings">${t('bookings')} →</button></div>
    <div class="record-list">${picks || `<div class="empty"><b>${t('noPickups')}</b>${t('noPickupsHint')}</div>`}</div>`;
}

function bookingPage() {
  const filterStatuses = ['new_assigned', 'accepted', 'on_the_way', 'picked_up', 'godown_received', 'not_picked'];
  const rows = state.pickups.filter((pickup) => {
    const matchesStatus = state.filter === 'today'
      ? todayInIndia(new Date(pickup.createdAt)) === todayInIndia()
      : state.filter === 'all'
        || (state.filter === 'new_assigned'
          ? ['new', 'assigned'].includes(pickup.status)
          : pickup.status === state.filter);
    const query = state.search.toLowerCase();
    const matchesText = !query || [pickup.bookingId, pickup.customerName, pickup.firmName, pickup.area, pickup.assignedStaffName]
      .some((value) => String(value || '').toLowerCase().includes(query));
    return matchesStatus && matchesText;
  });
  const filters = filterStatuses.map((status) => {
    const label = status === 'new_assigned' ? t('notStarted') : statusLabel(status);
    return `<button class="tab-chip ${state.filter === status ? 'active' : ''}" data-action="filter" data-filter="${status}">${label}</button>`;
  }).join('');
  return `${heading(t('bookings'), t('niceWork'), `<button class="btn" data-action="refresh">${t('refresh')}</button>`)}
    <div class="toolbar"><input data-action="search" value="${esc(state.search)}" placeholder="${t('search')}" aria-label="${t('search')}"></div>
    <div class="tab-row"><button class="tab-chip ${state.filter === 'today' ? 'active' : ''}" data-action="filter" data-filter="today">${t('today')}</button>
    <button class="tab-chip ${state.filter === 'all' ? 'active' : ''}" data-action="filter" data-filter="all">${t('allStatuses')}</button>${filters}</div>
    <div class="record-list">${rows.map(pickupCard).join('') || `<div class="empty"><b>${t('noPickups')}</b>${t('noPickupsHint')}</div>`}</div>`;
}

function newBookingPage() {
  const isCustomer = state.user.role === 'customer';
  const customerSelect = !isCustomer ? `<div class="field wide"><label for="booking-customer">${t('firm')}</label>
    <select id="booking-customer" name="customerId" required><option value="">${t('selectCustomer')}</option>
    ${state.customers.map((customer) => `<option value="${esc(customer.id)}" ${state.bookingCustomerId === customer.id ? 'selected' : ''}>${esc(customer.firmName || customer.name)} · ${esc(customer.area)}</option>`).join('')}</select></div>` : '';
  const assignSelect = ['owner', 'supervisor'].includes(state.user.role) ? `
    <div class="field"><label for="booking-staff">${t('assignedTo')}</label><select id="booking-staff" name="assignedStaffId">${staffOptions()}</select></div>
    <div class="field"><label for="booking-route">${t('route')}</label><select id="booking-route" name="routeId"><option value="">${t('noRoute')}</option>${state.routes.map((route) => `<option value="${esc(route.id)}">${esc(route.code)} · ${esc(route.name)}</option>`).join('')}</select></div>` : '';
  const customer = state.user;
  const dateDefault = localInputTime(new Date(Date.now() + 60 * 60 * 1000));
  return `${heading(t('newBooking'), t('authIntro'))}
    <form class="card" id="booking-form">
      <div class="field-grid">${customerSelect}
        <div class="field"><label for="booking-area">${t('area')}</label><input id="booking-area" name="area" value="${isCustomer ? esc(customer.area) : ''}" required></div>
        <div class="field"><label for="booking-landmark">${t('landmark')}</label><input id="booking-landmark" name="landmark" value="${isCustomer ? esc(customer.landmark) : ''}"></div>
        <div class="field"><label for="booking-boxes">${t('boxes')}</label><input id="booking-boxes" name="boxes" type="number" min="1" max="10000" required></div>
        <div class="field"><label for="booking-weight">${t('approxWeight')}</label><input id="booking-weight" name="approximateWeight" type="number" min="0" step="0.1"></div>
        <div class="field"><label for="booking-time">${t('pickupBy')}</label><input id="booking-time" name="promisedAt" type="datetime-local" value="${dateDefault}" required></div>
        <div class="field"><label for="booking-urgency">${t('urgency')}</label><select id="booking-urgency" name="urgency"><option value="normal">${t('normal')}</option><option value="urgent">${t('urgent')}</option></select></div>
        <div class="field wide"><label for="booking-destination">${t('destination')}</label><input id="booking-destination" name="destination"></div>
        <div class="field wide"><label for="booking-remarks">${t('remarks')}</label><textarea id="booking-remarks" name="remarks"></textarea></div>
        ${assignSelect}
      </div>
      <button class="btn primary space-top-xl" type="submit">${t('createPickup')}</button>
    </form>`;
}

function requestsPage() {
  const items = state.requests.map((user) => `<article class="request-card"><div>
    <b>${esc(user.name)} ${statusPill(user.status)}</b>
    <p>${roleLabel(user.role)} · ${esc(user.phone)}</p>
    ${user.firmName ? `<p>${esc(user.firmName)} · ${esc(user.area)} ${user.landmark ? `· ${esc(user.landmark)}` : ''}</p>` : ''}
    <p>${t('registered')}: ${formattedDate(user.createdAt)}${user.paymentType ? ` · ${t('payment')}: ${t(user.paymentType)}` : ''}</p>
  </div><div class="actions"><button class="btn soft small" data-action="decision" data-id="${esc(user.id)}" data-decision="approve">${t('approve')}</button>
    <button class="btn danger small" data-action="decision" data-id="${esc(user.id)}" data-decision="reject">${t('reject')}</button></div></article>`).join('');
  return `${heading(t('accountRequests'), t('role'))}<div class="request-list">${items || `<div class="empty">${t('noRequests')}</div>`}</div>`;
}

function routesPage() {
  const rows = state.routes.map((route) => `<tr><td><b>${esc(route.code)}</b></td><td>${esc(route.name)}</td>
    <td>${esc(route.primaryStaffName || '—')}</td><td>${esc(route.backupStaffName || '—')}</td>
    <td>${['owner', 'supervisor'].includes(state.user.role) ? `<button class="btn small" data-action="route-edit" data-id="${esc(route.id)}">${t('update')}</button>` : ''}</td></tr>`).join('');
  const form = ['owner', 'supervisor'].includes(state.user.role) ? `<form id="route-form" class="card">
    <h3>${t('createRoute')}</h3><div class="field-grid">
      <div class="field"><label for="route-code">${t('routeCode')}</label><input id="route-code" name="code" required maxlength="20"></div>
      <div class="field"><label for="route-name">${t('routeName')}</label><input id="route-name" name="name" required maxlength="100"></div>
      <div class="field"><label for="route-primary">${t('primaryStaff')}</label><select id="route-primary" name="primaryStaffId">${staffOptions()}</select></div>
      <div class="field"><label for="route-backup">${t('backupStaff')}</label><select id="route-backup" name="backupStaffId">${staffOptions()}</select></div>
    </div><button class="btn primary space-top" type="submit">${t('createRoute')}</button></form>` : '';
  return `${heading(t('routes'), t('routeAssignments'))}
    ${form}<div class="section-title"><h2>${t('routes')}</h2></div>
    ${rows ? `<div class="table-wrap"><table><thead><tr><th>${t('routeCode')}</th><th>${t('routeName')}</th><th>${t('primaryStaff')}</th><th>${t('backupStaff')}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : `<div class="empty">${t('noRoutes')}</div>`}`;
}

function customersPage() {
  const rows = state.customers.map((customer) => `<article class="request-card"><div>
    <b>${esc(customer.firmName || customer.name)}</b><p>${esc(customer.name)} · ${esc(customer.phone)}</p>
    <p>${esc(customer.area)} ${customer.landmark ? `· ${esc(customer.landmark)}` : ''} · ${t(customer.paymentType || 'paid')}</p>
    <p>${customer.regularCustomer ? t('regularCustomer') : ''} ${customer.usualPickupTime ? `· ${esc(customer.usualPickupTime)}` : ''}</p>
  </div>
  ${['owner', 'supervisor'].includes(state.user.role) ? `<form class="inline-form" data-form="customer-assignment" data-id="${esc(customer.id)}">
    <select name="routeId"><option value="">${t('noRoute')}</option>${state.routes.map((route) => `<option value="${esc(route.id)}" ${customer.routeId === route.id ? 'selected' : ''}>${esc(route.code)} · ${esc(route.name)}</option>`).join('')}</select>
    <select name="primaryStaffId" aria-label="${t('primaryStaff')}">${staffOptions(customer.primaryStaffId)}</select>
    <select name="backupStaffId" aria-label="${t('backupStaff')}">${staffOptions(customer.backupStaffId)}</select>
    <button class="btn small" type="submit">${t('saveAssignment')}</button></form>` : `<span class="status">${esc(customer.category || 'C')}</span>`}
  </article>`).join('');
  return `${heading(t('customers'), t('customerMaster'))}<div class="request-list">${rows || `<div class="empty">${t('noCustomers')}</div>`}</div>`;
}

function staffPage() {
  const rows = state.staff.map((member) => `<tr><td><b>${esc(member.name)}</b></td><td>${roleLabel(member.role)}</td>
    <td>${esc(member.phone)}</td><td>${esc(member.area || '—')}</td><td>${statusPill(member.status)}</td></tr>`).join('');
  return `${heading(t('staff'), t('teamMembers'))}
    ${rows ? `<div class="table-wrap"><table><thead><tr><th>${t('fullName')}</th><th>${t('role')}</th><th>${t('phone')}</th><th>${t('area')}</th><th>${t('status')}</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<div class="empty">${t('noStaff')}</div>`}`;
}

function csvCell(value) {
  let text = value == null ? '' : String(value);
  if (typeof value === 'string' && /^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

function downloadCsv(filename, headers, rows) {
  const content = `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function reportCsvFilename(kind) {
  const period = state.reportMode === 'monthly'
    ? state.report?.month
    : state.report?.date;
  return `pickup-${kind}-${period || 'report'}.csv`;
}

function downloadCustomerReport() {
  const customers = state.report?.customers || [];
  downloadCsv(reportCsvFilename('customers'), [
    t('firm'), t('fullName'), t('area'), t('regular'),
    t('bookingCount'), t('boxesBooked'), t('boxesPicked'), t('boxesReceived'),
    t('lastBookingInPeriod'), t('lastBookingEver'),
  ], customers.map((customer) => [
    customer.firmName || customer.customerName,
    customer.customerName,
    customer.area,
    customer.regularCustomer ? t('yes') : t('no'),
    customer.bookings,
    customer.bookedBoxes,
    customer.pickedBoxes,
    customer.receivedBoxes,
    customer.lastBookingInPeriod || t('noBookingInPeriod'),
    customer.lastBookingAt,
  ]));
}

function downloadPickupReport() {
  const pickups = state.report?.pickups || [];
  downloadCsv(reportCsvFilename('pickups'), [
    t('bookingId'), t('reportDate'), t('firm'), t('fullName'), t('area'),
    t('assignedTo'), t('boxesBooked'), t('boxesPicked'), t('boxesReceived'), t('status'),
  ], pickups.map((pickup) => [
    pickup.bookingId,
    pickup.createdAt,
    pickup.firmName || pickup.customerName,
    pickup.customerName,
    pickup.area,
    pickup.assignedStaffName,
    pickup.boxes,
    ['picked_up', 'godown_received'].includes(pickup.status) ? pickup.actualBoxes : '',
    pickup.status === 'godown_received' ? pickup.receivedBoxes : '',
    statusLabel(pickup.status),
  ]));
}

function reportPage() {
  const report = state.report;
  const customers = report?.customers || [];
  return `${heading(t('reports'), t('reportHint'))}
    <div class="tab-row">
      <button class="tab-chip ${state.reportMode !== 'monthly' ? 'active' : ''}" data-action="report-mode" data-mode="daily">${t('dailyReport')}</button>
      <button class="tab-chip ${state.reportMode === 'monthly' ? 'active' : ''}" data-action="report-mode" data-mode="monthly">${t('monthlyReport')}</button>
    </div>
    <div class="toolbar"><input type="${state.reportMode === 'monthly' ? 'month' : 'date'}" id="report-date" value="${esc(state.reportDate || '')}">
      <input type="search" id="report-shop" value="${esc(state.reportShop)}" placeholder="${t('shopNameFilter')}" aria-label="${t('shopNameFilter')}">
      <button class="btn primary" data-action="report-run">${t('update')}</button></div>
    ${report ? `<div class="actions report-downloads">
      <button class="btn soft" data-action="report-download-customers">${t('downloadCustomers')}</button>
      <button class="btn" data-action="report-download-pickups">${t('downloadPickups')}</button>
    </div>
    <div class="metric-grid">
      ${metric(t('total'), report.total)}${metric(t('completed'), report.completed, 'green')}
      ${metric(t('pending'), report.pending, 'amber')}${metric(t('missed'), report.missed, report.missed ? 'red' : '')}
      ${metric(t('late'), report.late, report.late ? 'red' : '')}${metric(t('lostFreight'), report.estimatedFreightLoss || 0, report.estimatedFreightLoss ? 'red' : '')}
      ${metric(t('onTimeRate'), report.onTimeRate == null ? '—' : `${report.onTimeRate}%`, 'green')}
    </div>
    <div class="section-title"><h2>${t('customerActivity')}</h2><small>${t('matchingCustomers')}: ${customers.length}</small></div>
    ${customers.length ? `<div class="table-wrap"><table><thead><tr>
      <th>${t('firm')}</th><th>${t('area')}</th><th>${t('regular')}</th><th>${t('bookingCount')}</th>
      <th>${t('boxesBooked')}</th><th>${t('boxesPicked')}</th><th>${t('boxesReceived')}</th>
      <th>${t('lastBookingInPeriod')}</th><th>${t('lastBookingEver')}</th>
    </tr></thead><tbody>${customers.map((customer) => `<tr>
      <td><b>${esc(customer.firmName || customer.customerName)}</b><br><small>${esc(customer.customerName)}</small></td>
      <td>${esc(customer.area || '—')}</td><td>${customer.regularCustomer ? t('yes') : t('no')}</td>
      <td>${customer.bookings}</td><td>${customer.bookedBoxes}</td><td>${customer.pickedBoxes}</td><td>${customer.receivedBoxes}</td>
      <td>${customer.lastBookingInPeriod ? `${formattedDate(customer.lastBookingInPeriod)}${customer.lastBookingStatus ? `<br>${statusPill(customer.lastBookingStatus)}` : ''}` : t('noBookingInPeriod')}</td>
      <td>${customer.lastBookingAt ? formattedDate(customer.lastBookingAt) : t('noPriorPickup')}</td>
    </tr>`).join('')}</tbody></table></div>` : `<div class="empty">${t('noCustomers')}</div>`}
    <div class="section-title"><h2>${t('topStaff')}</h2></div>
    ${(report.staff || []).length ? `<div class="table-wrap"><table><thead><tr><th>${t('staff')}</th><th>${t('phone')}</th>${state.reportMode === 'monthly' ? `<th>${t('activeDays')}</th>` : ''}<th>${t('pickedBoxes')}</th></tr></thead><tbody>
      ${report.staff.map((person) => `<tr><td>${esc(person.name)}</td><td>${esc(person.phone)}</td>${state.reportMode === 'monthly' ? `<td>${person.activeDays}</td>` : ''}<td>${person.pickedBoxes ?? person.pickedUp}</td></tr>`).join('')}
    </tbody></table></div>` : `<div class="empty">${t('noReportData')}</div>`}
    ${state.reportMode === 'monthly' ? `<div class="section-title"><h2>${t('perDay')}</h2></div>
      <div class="table-wrap"><table><thead><tr><th>${t('reportDate')}</th><th>${t('total')}</th><th>${t('completed')}</th><th>${t('missed')}</th></tr></thead><tbody>
      ${(report.perDay || []).map((day) => `<tr><td>${esc(day.date)}</td><td>${day.total}</td><td>${day.completed}</td><td>${day.missed}</td></tr>`).join('')}</tbody></table></div>` : ''}`
      : `<div class="empty">${t('noReportData')}</div>`}`;
}

function notificationsPage() {
  const messages = state.notifications.map((item) => `<article class="request-card"><div>
    <b>${esc(item.bookingId || t('app'))} · ${esc(item.eventType.replaceAll('_', ' '))}</b>
    <p>${esc(item.recipientName || '')} · ${formattedDate(item.createdAt)}</p><p>${esc(item.details)}</p>
  </div>${statusPill(item.status)}</article>`).join('');
  const missing = (state.whatsapp?.missingTemplates || []).join(', ');
  const setup = state.whatsapp?.configured && !missing
    ? t('notificationHelp')
    : `${t('notificationHelp')}${state.whatsapp?.configured && missing ? ` ${t('not_configured')}: ${esc(missing)}` : ''}`;
  return `${heading(t('notifications'), t('deliveryStatus'))}
    <div class="code-box">${setup}</div><div class="section-title"><h2>${t('notifications')}</h2></div>
    <div class="request-list">${messages || `<div class="empty">${t('noNotifications')}</div>`}</div>`;
}

function renderPage() {
  switch (state.page) {
    case 'dashboard': return dashboardPage();
    case 'bookings': return bookingPage();
    case 'newBooking': return newBookingPage();
    case 'requests': return requestsPage();
    case 'routes': return routesPage();
    case 'customers': return customersPage();
    case 'staff': return staffPage();
    case 'reports': return reportPage();
    case 'notifications': return notificationsPage();
    default: return dashboardPage();
  }
}

async function loadCore() {
  const [dashboard, pickups] = await Promise.all([api('/api/dashboard'), api('/api/pickups')]);
  state.dashboard = dashboard;
  state.pickups = pickups.pickups;
  if (['owner', 'supervisor'].includes(state.user.role)) {
    const [requests, staff, customers, routes] = await Promise.all([
      api('/api/admin/users?status=pending'), api('/api/admin/staff'),
      api('/api/admin/customers'), api('/api/admin/routes'),
    ]);
    state.requests = requests.users;
    state.staff = staff.staff;
    state.customers = customers.customers;
    state.routes = routes.routes;
  } else if (['booking_staff', 'godown_staff'].includes(state.user.role)) {
    const customers = await api('/api/admin/customers');
    state.customers = customers.customers;
    if (state.user.role === 'booking_staff') {
      const [staff, routes] = await Promise.all([api('/api/admin/staff'), api('/api/admin/routes')]);
      state.staff = staff.staff;
      state.routes = routes.routes;
    }
  }
}

async function loadPageData() {
  if (state.page === 'reports') await loadReport();
  if (state.page === 'notifications') {
    const result = await api('/api/admin/notifications');
    state.notifications = result.notifications;
    state.whatsapp = result.whatsapp;
  }
  render();
}

async function loadReport() {
  const mode = state.reportMode || 'daily';
  const today = todayInIndia();
  state.reportDate ||= mode === 'monthly'
    ? today.slice(0, 7)
    : today;
  const params = new URLSearchParams({
    [mode === 'monthly' ? 'month' : 'date']: state.reportDate,
  });
  if (state.reportShop.trim()) params.set('shop', state.reportShop.trim());
  state.report = await api(`/api/reports/${mode}?${params}`);
}

async function loadSession() {
  try {
    const result = await api('/api/me');
    state.user = result.user;
    await loadCore();
  } catch (error) {
    if (!error.message.includes('Sign in')) toast(error.message, 'error');
    state.user = null;
  }
  render();
}

function render() {
  if (state.user) renderShell();
  else renderAuth();
}

function openModal(title, content) {
  document.getElementById('modal-root').innerHTML = `<div class="modal-backdrop" data-action="modal-backdrop">
    <section class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal-head"><h2>${esc(title)}</h2><button type="button" aria-label="${t('cancel')}" data-action="modal-close">×</button></div>${content}
    </section></div>`;
}

function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

function editRouteModal(id) {
  const route = state.routes.find((item) => item.id === id);
  if (!route) return toast(t('noRoutes'), 'error');
  openModal(t('update'), `<form id="route-edit-form" data-id="${esc(id)}">
    <div class="field-grid">
      <div class="field"><label for="edit-route-code">${t('routeCode')}</label><input id="edit-route-code" name="code" value="${esc(route.code)}" required maxlength="20"></div>
      <div class="field"><label for="edit-route-name">${t('routeName')}</label><input id="edit-route-name" name="name" value="${esc(route.name)}" required maxlength="100"></div>
      <div class="field"><label for="edit-route-primary">${t('primaryStaff')}</label><select id="edit-route-primary" name="primaryStaffId">${staffOptions(route.primaryStaffId)}</select></div>
      <div class="field"><label for="edit-route-backup">${t('backupStaff')}</label><select id="edit-route-backup" name="backupStaffId">${staffOptions(route.backupStaffId)}</select></div>
    </div><div class="actions space-top"><button class="btn primary" type="submit">${t('save')}</button><button class="btn" type="button" data-action="modal-close">${t('cancel')}</button></div>
  </form>`);
}

function pickupActionModal(action, pickupId) {
  if (action === 'pickup-accept' || action === 'pickup-way') {
    return runPickupAction(pickupId, action === 'pickup-accept' ? 'accept' : 'on_the_way');
  }
  if (action === 'pickup-done') {
    openModal(t('confirmPicked'), `<form id="pickup-action-form" data-pickup-id="${esc(pickupId)}" data-action-name="picked_up">
      <div class="field"><label for="actual-boxes">${t('actualBoxes')}</label><input id="actual-boxes" name="actualBoxes" type="number" min="0" required></div>
      <div class="actions space-top"><button class="btn primary" type="submit">${t('save')}</button><button class="btn" type="button" data-action="modal-close">${t('cancel')}</button></div></form>`);
  } else if (action === 'pickup-godown') {
    const pickup = state.pickups.find((item) => item.id === pickupId);
    openModal(t('receivedAtGodown'), `<form id="pickup-action-form" data-pickup-id="${esc(pickupId)}" data-action-name="godown_received">
      <div class="field-grid"><div class="field"><label for="received-boxes">${t('receivedBoxes')}</label><input id="received-boxes" name="receivedBoxes" type="number" min="0" value="${pickup?.actualBoxes ?? pickup?.boxes ?? ''}" required></div>
      <div class="field wide"><label for="mismatch-note">${t('mismatchNote')}</label><textarea id="mismatch-note" name="remarks"></textarea></div></div>
      <div class="actions space-top"><button class="btn primary" type="submit">${t('save')}</button><button class="btn" type="button" data-action="modal-close">${t('cancel')}</button></div></form>`);
  } else if (action === 'pickup-issue') {
    const reasons = ['customer_unavailable', 'parcel_not_ready', 'vehicle_delayed', 'staff_issue', 'location_issue', 'rate_issue', 'customer_cancelled', 'other'];
    openModal(t('reportIssue'), `<form id="pickup-action-form" data-pickup-id="${esc(pickupId)}" data-action-name="issue">
      <div class="field-grid"><div class="field wide"><label for="issue-reason">${t('issueReason')}</label><select id="issue-reason" name="reason" required>${reasons.map((reason) => `<option value="${reason}">${t(reason)}</option>`).join('')}</select></div>
      <div class="field"><label for="freight-value">${t('estimatedFreight')}</label><input id="freight-value" name="estimatedFreightValue" type="number" min="0" step="0.01"></div>
      <div class="field"><label for="complaint">${t('complaint')}</label><input id="complaint" name="complaint"></div>
      <div class="field wide"><label for="issue-notes">${t('issueNotes')}</label><textarea id="issue-notes" name="notes"></textarea></div>
      <div class="field wide"><label for="corrective-action">${t('correctiveAction')}</label><textarea id="corrective-action" name="correctiveAction"></textarea></div></div>
      <div class="actions space-top"><button class="btn danger" type="submit">${t('reportIssue')}</button><button class="btn" type="button" data-action="modal-close">${t('cancel')}</button></div></form>`);
  } else if (action === 'pickup-cancel') {
    if (confirm(t('cancelPickup') + '?')) runPickupAction(pickupId, 'cancel');
  }
}

async function runPickupAction(id, action, payload = {}) {
  try {
    const result = await api(`/api/pickups/${encodeURIComponent(id)}/action`, { method: 'POST', body: { action, ...payload } });
    closeModal();
    await loadCore();
    render();
    if (result.messageDelivery?.status === 'sent') toast(t('notificationSent'));
    else if (result.messageDelivery?.status === 'failed') toast(t('notificationFailed'), 'warn');
    else if (result.messageDelivery?.status === 'not_configured') toast(t('demoMessage'), 'warn');
    else toast(t('update'));
  } catch (error) {
    toast(error.message, 'error');
  }
}

async function showHistory(id) {
  try {
    const result = await api(`/api/pickups/${encodeURIComponent(id)}/events`);
    const items = result.events.map((event) => `<div class="timeline-item"><b>${esc(event.type.replaceAll('_', ' '))}</b>
      <p>${formattedDate(event.createdAt)} · ${esc(event.actorName)} (${roleLabel(event.actorRole)})</p>
      ${event.details.reason ? `<p>${esc(t(event.details.reason) || event.details.reason)}</p>` : ''}
      ${event.details.notes ? `<p>${esc(event.details.notes)}</p>` : ''}</div>`).join('');
    openModal(t('history'), `<div class="timeline">${items || `<div class="empty">${t('noPickups')}</div>`}</div>`);
  } catch (error) {
    toast(error.message, 'error');
  }
}

function formValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}

document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  try {
    if (form.id === 'auth-form') {
      const values = formValues(form);
      state.phone = values.phone;
      if (state.authMode === 'register' && values.role === 'customer' && (!values.firmName || !values.area)) {
        toast(t('profileMissing'), 'warn');
        return;
      }
      if (state.authMode === 'register') {
        state.authRole = values.role;
        const profile = { ...values, regularCustomer: Boolean(form.elements.regularCustomer?.checked) };
        const result = await api('/api/auth/otp/request', { method: 'POST', body: { phone: values.phone, intent: 'register', role: values.role, profile } });
        state.challengeId = result.challengeId || null;
        state.devCode = result.debugCode || null;
        if (!state.challengeId) {
          toast(result.message, 'warn');
          return;
        }
      } else {
        const result = await api('/api/auth/otp/request', { method: 'POST', body: { phone: values.phone, intent: 'login' } });
        state.challengeId = result.challengeId || null;
        state.devCode = result.debugCode || null;
        if (!state.challengeId) {
          toast(result.message, 'warn');
          return;
        }
      }
      render();
      document.getElementById('otp')?.focus();
    } else if (form.id === 'otp-form') {
      if (!state.challengeId) throw new Error(t('signInAgain'));
      const values = formValues(form);
      const result = await api('/api/auth/otp/verify', {
        method: 'POST', body: { challengeId: state.challengeId, phone: state.phone, code: values.code },
      });
      state.challengeId = null;
      state.devCode = null;
      if (result.authenticated) {
        state.user = result.user;
        state.page = 'dashboard';
        state.registrationPending = false;
        await loadCore();
      } else {
        state.registrationPending = true;
      }
      render();
    } else if (form.id === 'booking-form') {
      const values = formValues(form);
      values.boxes = Number(values.boxes);
      values.approximateWeight = values.approximateWeight ? Number(values.approximateWeight) : null;
      values.promisedAt = new Date(values.promisedAt).toISOString();
      const result = await api('/api/pickups', { method: 'POST', body: values });
      await loadCore();
      state.page = 'bookings';
      render();
      if (result.messageDelivery?.status === 'sent') toast(t('notificationSent'));
      else if (result.messageDelivery?.status === 'failed') toast(t('notificationFailed'), 'warn');
      else toast(t('demoMessage'), 'warn');
    } else if (form.id === 'route-form') {
      const result = await api('/api/admin/routes', { method: 'POST', body: formValues(form) });
      await loadCore();
      toast(t('createRoute'));
      render();
    } else if (form.id === 'route-edit-form') {
      const result = await api(`/api/admin/routes/${encodeURIComponent(form.dataset.id)}`, {
        method: 'PATCH', body: formValues(form),
      });
      state.routes = state.routes.map((route) => route.id === result.route.id ? result.route : route);
      closeModal();
      render();
      toast(t('save'));
    } else if (form.matches('[data-form="customer-assignment"]')) {
      const id = form.dataset.id;
      await api(`/api/admin/customers/${encodeURIComponent(id)}/assign`, { method: 'POST', body: formValues(form) });
      await loadCore();
      render();
      toast(t('saveAssignment'));
    } else if (form.id === 'pickup-action-form') {
      const payload = formValues(form);
      if (payload.actualBoxes !== undefined) payload.actualBoxes = Number(payload.actualBoxes);
      if (payload.receivedBoxes !== undefined) payload.receivedBoxes = Number(payload.receivedBoxes);
      await runPickupAction(form.dataset.pickupId, form.dataset.actionName, payload);
    }
  } catch (error) {
    toast(error.message || t('unexpected'), 'error');
  }
});

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  try {
    if (action === 'language') {
      preserveAuthDraft();
      state.lang = button.dataset.lang;
      localStorage.setItem('hanumann_language', state.lang);
      render();
    } else if (action === 'auth-mode') {
      preserveAuthDraft();
      state.authMode = button.dataset.mode;
      state.authDraft = null;
      state.challengeId = null;
      state.devCode = null;
      state.registrationPending = false;
      render();
    } else if (action === 'change-phone') {
      state.challengeId = null;
      state.devCode = null;
      render();
    } else if (action === 'navigate') {
      state.page = button.dataset.page;
      state.filter = 'today';
      state.search = '';
      await loadPageData();
    } else if (action === 'logout') {
      await api('/api/auth/logout', { method: 'POST', body: {} });
      state.user = null;
      state.challengeId = null;
      render();
    } else if (action === 'refresh') {
      await loadCore();
      render();
    } else if (action === 'filter') {
      state.filter = button.dataset.filter;
      render();
    } else if (action === 'report-mode') {
      state.reportMode = button.dataset.mode;
      state.reportDate = '';
      await loadReport();
      render();
    } else if (action === 'report-run') {
      state.reportDate = document.getElementById('report-date').value;
      state.reportShop = document.getElementById('report-shop').value.trim();
      await loadReport();
      render();
    } else if (action === 'report-download-customers') {
      downloadCustomerReport();
    } else if (action === 'report-download-pickups') {
      downloadPickupReport();
    } else if (action.startsWith('pickup-')) {
      pickupActionModal(action, button.dataset.id);
    } else if (action === 'history') {
      await showHistory(button.dataset.id);
    } else if (action === 'route-edit') {
      editRouteModal(button.dataset.id);
    } else if (action === 'assign') {
      const select = document.querySelector(`[data-assign-select="${CSS.escape(button.dataset.id)}"]`);
      if (!select?.value) throw new Error(t('chooseStaff'));
      await api(`/api/pickups/${encodeURIComponent(button.dataset.id)}/assign`, { method: 'POST', body: { staffId: select.value } });
      await loadCore();
      render();
      toast(t('assign'));
    } else if (action === 'decision') {
      await api(`/api/admin/users/${encodeURIComponent(button.dataset.id)}/decision`, {
        method: 'POST', body: { decision: button.dataset.decision },
      });
      await loadCore();
      render();
      toast(t(button.dataset.decision));
    } else if (action === 'followup-booking') {
      state.bookingCustomerId = button.dataset.id;
      state.page = 'newBooking';
      await loadPageData();
    } else if (action === 'modal-close' || (action === 'modal-backdrop' && event.target === button)) {
      closeModal();
    }
  } catch (error) {
    toast(error.message || t('unexpected'), 'error');
  }
});

document.addEventListener('input', (event) => {
  if (event.target.matches('[data-action="search"]')) {
    state.search = event.target.value;
    const selectionStart = event.target.selectionStart;
    render();
    const input = document.querySelector('[data-action="search"]');
    input.focus();
    input.setSelectionRange(selectionStart, selectionStart);
  }
});

document.addEventListener('change', (event) => {
  if (event.target.id === 'account-role') {
    preserveAuthDraft();
    state.authRole = event.target.value;
    render();
    document.getElementById('account-role')?.focus();
  }
});

async function start() {
  try {
    const health = await api('/api/health');
    state.demoMode = Boolean(health.demoMode);
    await loadSession();
  } catch (error) {
    document.getElementById('app').innerHTML = `<div class="auth-content"><div class="auth-card"><h2>${t('errorTitle')}</h2><p>${esc(error.message)}</p></div></div>`;
  }
}

start();

setInterval(async () => {
  if (!state.user || document.hidden || document.querySelector('#modal-root .modal')
    || document.activeElement?.matches('input, textarea, select')) return;
  try {
    await loadCore();
    render();
  } catch (error) {
    console.error('Background data refresh failed:', error);
    toast(error.message || t('unexpected'), 'error');
  }
}, 15000);
