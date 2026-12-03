// Primary-source pages were fetched successfully on 2026-12-03.
// Examples, exercises, and numerical cases are fictional teaching material.
// Calculations expose their assumptions; they do not predict business success.

const references = {
  canvas: {
    title: "The Business Model Canvas",
    author: "Strategyzer",
    url: "https://www.strategyzer.com/library/the-business-model-canvas",
    description:
      "The creators' overview of the nine connected building blocks of a business model, with an emphasis on revising the canvas as evidence arrives.",
  },
  valueProposition: {
    title: "The Value Proposition Canvas",
    author: "Strategyzer",
    url: "https://www.strategyzer.com/library/the-value-proposition-canvas",
    description:
      "The official framework for connecting a customer's jobs, pains, and gains with an offer's products and services, pain relievers, and gain creators.",
  },
  businessModel: {
    title: "What is a Business Model?",
    author: "Alexander Osterwalder / Strategyzer",
    url: "https://www.strategyzer.com/library/what-is-a-business-model",
    description:
      "Osterwalder explains how a business creates and captures value and identifies the nine elements that connect customers, delivery, resources, partners, revenues, and costs.",
  },
  startupSearch: {
    title: "What's A Startup? First Principles.",
    author: "Steve Blank",
    url: "https://steveblank.com/2010/01/25/whats-a-startup-first-principles/",
    description:
      "Blank defines a startup around the search for a repeatable, scalable business model and describes testing whether customers behave as the model predicts.",
  },
  customerDiscovery: {
    title:
      "How to Find a Market? Use Jobs-To-Be-Done as the Front End of Customer Discovery",
    author: "Steve Blank, presenting work by Anthony Ulwick and Ted Thayer",
    url: "https://steveblank.com/2021/11/04/market-definition-its-the-front-end-of-customer-discovery/",
    description:
      "A primary-source discussion of customer development and defining a market through a group of people and the job they are trying to accomplish.",
  },
  lean: {
    title: "The Lean Startup: Methodology",
    author: "Eric Ries / The Lean Startup",
    url: "https://theleanstartup.com/principles",
    description:
      "The official introduction to validated learning, minimum viable products, actionable metrics, and the build-measure-learn feedback loop.",
  },
  breakEven: {
    title: "Plan your business: startup costs and break-even point",
    author: "U.S. Small Business Administration",
    url: "https://www.sba.gov/counseling/plan-your-business/#breakeven-point",
    description:
      "SBA guidance on startup expenses, fixed and variable costs, contribution margin, and estimating break-even units and sales. The former business-guide URL redirects here.",
  },
  ycAdvice: {
    title: "YC's Essential Startup Advice",
    author: "Geoff Ralston / Y Combinator",
    url: "https://www.ycombinator.com/blog/ycs-essential-startup-advice",
    description:
      "Practitioner advice on useful early launches, manual customer work, focus, unit economics, premature scaling, founder relationships, fundraising, and wellbeing.",
  },
  safe: {
    title: "The SAFE: the open standard for startup fundraising",
    author: "Y Combinator",
    url: "https://www.ycombinator.com/safe#downloads",
    description:
      "YC's explanation and official forms for simple agreements for future equity, including post-money valuation caps, conversion, discounts, and optional pro rata rights.",
  },
  darkPatterns: {
    title:
      "FTC Report Shows Rise in Sophisticated Dark Patterns Designed to Trick and Trap Consumers",
    author: "Federal Trade Commission",
    url: "https://www.ftc.gov/news-events/news/press-releases/2022/09/ftc-report-shows-rise-sophisticated-dark-patterns-designed-trick-trap-consumers",
    description:
      "The FTC's account of its 2022 report on disguised advertising, difficult cancellation, hidden terms and fees, and manipulative data-sharing choices.",
  },
  security: {
    title: "Start with Security: A Guide for Business",
    author: "Federal Trade Commission",
    url: "https://www.ftc.gov/business-guidance/resources/start-security-guide-business",
    description:
      "U.S. business guidance drawn from FTC cases: minimize unnecessary personal information, restrict access, protect stored data, and consider security throughout operations.",
  },
};

export const sources = Object.values(references);

const cite = (...keys) =>
  keys.map((key) => ({
    title: references[key].title,
    url: references[key].url,
  }));

export const lessons = [
  {
    id: "discovery",
    title: "Find a problem worth solving",
    category: "Customer discovery",
    readTime: "4 min",
    summary:
      "Choose a specific customer, understand their existing behavior, and map the assumptions behind a business that could serve them.",
    body: [
      "Steve Blank describes a startup as an organization searching for a repeatable and scalable business model. Discovery begins by defining whose problem you are investigating and when it occurs. A market can be understood as a group of people trying to accomplish a particular job. Identify the user, the person who pays, and anyone who can block adoption; these may be different people. Learn what they do today, including spreadsheets, competitors, manual work, and choosing to do nothing.",
      "Strategyzer's Value Proposition Canvas separates the customer profile from the proposed offer. In the profile, record jobs customers need to complete, pains such as wasted time or risk, and gains they hope to achieve. Jobs can involve practical tasks, social expectations, or emotional needs. In the value map, connect your products and services to specific pain relievers and gain creators. Prioritize the few needs that matter most; a feature list alone does not establish that an offer fits a customer.",
      "Use the Business Model Canvas to connect nine hypotheses: customer segments, value propositions, channels, customer relationships, revenue streams, key resources, key activities, key partnerships, and cost structure. Changing one block can change several others. Selling through a partner may improve reach while adding commissions and reducing direct customer contact. Date each version and mark which statements are guesses, which have supporting evidence, and which have been contradicted. A completed canvas is a map for investigation, rather than proof of demand.",
      "In interviews, ask about a recent real event: what happened, what the person tried, what it cost, and who decided to pay. Ask to see a workflow or artifact when permission allows. A question such as 'Would you use my app?' invites polite speculation and gives little evidence about switching behavior. Interview people beyond friends and enthusiastic early supporters, and preserve contradictory accounts. A handful of interviews can reveal patterns and improve questions; it cannot establish the percentage of an entire market that will buy.",
    ],
    example:
      "Suppose a repair-shop owner says they need a better calendar. Exploring the last missed appointment reveals that staff cannot reliably confirm bookings while repairing devices. The job becomes 'keep the repair schedule accurate during a busy shift.' A confirmation service, a clearer staff process, and a calendar integration are competing solutions to investigate.",
    tryThis:
      "Choose one customer segment and interview five people about their most recent attempt to solve the same problem. Record the current workaround, frequency, consequences, buyer, and one fact that challenges your idea. Update three canvas assumptions and select the least-supported assumption that could make the business unworkable.",
    sources: cite(
      "canvas",
      "valueProposition",
      "businessModel",
      "customerDiscovery",
      "startupSearch",
    ),
  },
  {
    id: "validation",
    title: "Turn assumptions into evidence",
    category: "Experiments and learning",
    readTime: "4 min",
    summary:
      "Design a fair test of the riskiest assumption, define the decision in advance, and distinguish interest from behavior.",
    body: [
      "An attractive idea contains several different risks. Customers might not care enough to switch, a solution might be difficult to deliver, or the price might not cover the work. Choose a test that addresses the assumption whose failure would most change your next investment. Interviews help explain a problem; a payment test examines willingness to pay; a technical prototype examines feasibility. Evidence from one kind of test does not automatically resolve the others. The purpose is to make a better decision about the next commitment of time and money.",
      "Before building, write down the customer segment, the hypothesis, the offer, the observable action, the denominator, the time window, and the result that would change your decision. Also set a spending limit and customer protections. The Lean Startup's build-measure-learn loop makes learning the purpose of a release. Plan backward from the decision: identify what you need to learn, choose a useful measurement, and then build the smallest test capable of producing that evidence. This reduces the temptation to justify a favorite feature after it has been built.",
      "Keep the strength and limits of evidence visible. Compliments and email signups require less commitment than paying, using the product, or renewing. A letter of intent may be conditional or nonbinding. A refundable deposit is evidence about the terms actually offered, including the refund, rather than proof of full-price retention. Report counts alongside rates, separate customer segments, and avoid changing several variables at once when you need to understand a cause. Small or self-selected samples leave substantial uncertainty; an arbitrary conversion threshold is not a universal standard.",
      "At review time, compare the observed behavior with the original hypothesis and consider alternative explanations. A weak result could reflect the wrong audience, a confusing offer, unreliable delivery, or a low-priority problem. Persevere when the evidence supports another useful test; pivot when evidence challenges a central assumption; stop an experiment when its learning no longer justifies its cost. A pivot should state what belief changed and what will be tested next. Recording an honest negative result is progress when it prevents a larger unsupported commitment.",
    ],
    example:
      "A fictional test offers a refundable pilot to 50 qualified shop owners, and six pay a deposit: 12% conversion. Only two of those six use the service during the second week. The experiment provides different evidence about initial commitment and continued use. Interviewing the four who stopped could be more valuable than immediately buying more traffic.",
    formula:
      "Observed conversion rate = people completing the defined action / eligible people offered the same opportunity; Conversion percentage = observed conversion rate * 100. Define the action, audience, and observation window before measuring. A zero denominator makes the rate undefined.",
    tryThis:
      "Write one hypothesis that could fail and a one-week test with a budget cap. Specify a minimum result that would justify your next experiment, a result that would trigger a change, and one alternative explanation to investigate. Afterward, report the raw counts, the rate, and what remains unknown.",
    sources: cite("lean", "startupSearch", "canvas"),
  },
  {
    id: "mvp",
    title: "Build the smallest useful experiment",
    category: "Product and delivery",
    readTime: "4 min",
    summary:
      "Deliver a narrow piece of genuine value, observe customers using it, and choose features for what they help you learn.",
    body: [
      "A minimum viable product starts a learning process around a specific customer and hypothesis. Its scope depends on the uncertainty being tested. A landing page can test response to an offer, but cannot demonstrate that the product works. A concierge pilot can test whether a manually delivered outcome is valuable, while leaving automated delivery costs unresolved. A technical prototype can test whether an integration is possible without demonstrating demand. Choose the form that answers the next important question, and explicitly record the questions it leaves open.",
      "YC advises launching early when the product offers a meaningful amount of utility and doing manual work that would not scale. For a scheduling service, a founder might personally configure reminders for the first few shops before building a self-service system. This gives access to the real workflow and its exceptions. Tell customers what the pilot includes, where people are involved, what it costs, and what happens if delivery fails. Speed still needs boundaries for safety, privacy, accessibility, and truthful promises.",
      "Limit work to a coherent customer journey: entering a booking, receiving a confirmation, handling a change, and getting help. Rank a proposed feature by the assumption it tests, the customer problem it addresses, its effort, and the opportunity cost of delaying something else. YC's '90/10 solution' is a heuristic for seeking a useful shortcut, not a promise that every feature can be delivered with one tenth of the effort. Track support and manual operations as real delivery work so that a seemingly cheap MVP does not hide expensive labor.",
      "Close each loop by watching what customers actually do and by comparing similar groups over a defined period. If users stop at setup, investigate onboarding and whether the promised outcome is compelling. If they complete setup but do not return, investigate recurring need and delivered value. Pair usage evidence with conversations and service-quality data. Build the next version around the strongest unresolved explanation. Shipping many features, polishing a demonstration, or attracting attention can all consume the weekly action budget without resolving the uncertainty that matters.",
    ],
    example:
      "Suppose six shops join a manual reminder pilot. The founder sends confirmations by hand and records 45 minutes of work per shop each week. Customers receive a useful service, but willingness to renew and the cost of reliable delivery still need testing. Automating the most repetitive step is worth considering once the team understands which exceptions need human attention.",
    tryThis:
      "Sketch a one-week concierge version and a two-week automated version of the same service. For each, list the customer outcome, cash cost, founder time, evidence produced, and uncertainty left unresolved. Choose one version and define an observation that would justify the next feature.",
    sources: cite("lean", "ycAdvice", "valueProposition"),
  },
  {
    id: "economics",
    title: "Make each sale and each week add up",
    category: "Unit economics and cash",
    readTime: "5 min",
    summary:
      "Separate revenue, contribution, operating result, and cash; calculate break-even and runway with explicit assumptions.",
    body: [
      "Define the unit before calculating its economics: a delivered order, a paid account-week, or an hour of service. Revenue equals units sold multiplied by their realized price in the chosen period. Deduct the variable costs associated with each unit, such as payment fees, fulfillment, usage-based infrastructure, and genuinely volume-dependent support. The remainder is contribution toward fixed costs. Identify fixed costs separately and split mixed costs into fixed and variable components where possible. Include discounts, refunds, and overlooked delivery work consistently, and avoid counting the same expense twice.",
      "The SBA's basic break-even formula divides fixed costs by the difference between price per unit and variable cost per unit. For indivisible units, round up. A positive contribution is required to cover positive fixed costs through additional sales; a zero or negative contribution cannot achieve that goal at unchanged prices and costs. Use the same period for fixed costs and sales. The simple model assumes a stable price, unit cost, product mix, and cost structure within the relevant capacity range. More products or a capacity jump require a revised model.",
      "Profit and cash answer different questions. An annual subscription collected today creates cash now but generally earns revenue over the service period; an invoice can record revenue before the customer pays. Inventory, equipment purchases, taxes, debt payments, and refunds can also change cash differently from operating profit. Track actual receipts and payments in a weekly cash forecast. For runway planning here, net cash burn is total cash paid out minus operating cash receipts, before new financing. Dividing unrestricted cash by positive net burn gives a rough runway estimate if that burn rate persists.",
      "Stress-test the assumptions before increasing commitments. A price cut can require a much larger increase in sales to preserve contribution. Higher volume may require another support worker, new equipment, or more working capital before customer payments arrive. Forecast those changes directly. A period with zero or negative net burn does not provide a useful finite runway quotient; inspect the future cash schedule instead. Break-even and runway are conditional planning calculations. Neither establishes demand, promises a financing outcome, nor estimates a real business's chance of succeeding.",
    ],
    example:
      "At $50 per account-week, $15 of variable cost per account-week, and $1,400 in weekly fixed costs, contribution is $35 and break-even is 40 paid accounts. Cutting the price to $40 reduces contribution to $25 and raises break-even to 56 accounts. That 20% price cut requires 40% more accounts, assuming unchanged costs and capacity.",
    formula:
      "Revenue = price * units; Contribution per unit = price - variable cost per unit; Contribution margin ratio = contribution per unit / positive price; Operating result within the modeled cost scope = units * contribution per unit - fixed costs; Break-even units = ceil(fixed costs / contribution per unit), for positive contribution; Break-even revenue = fixed costs / contribution margin ratio, for a positive ratio; Weekly net cash burn before new financing = total cash paid out - operating cash received; Approximate runway in weeks = unrestricted cash / positive weekly net cash burn.",
    tryThis:
      "Create a four-week cash forecast with payment dates, fixed expenses, variable delivery costs, and one delayed customer payment. Recalculate break-even after a 20% price cut and after a capacity increase adds a weekly salary. Explain whether each case improves revenue, contribution, cash, or some combination of the three.",
    sources: cite("breakEven", "ycAdvice"),
  },
  {
    id: "growth",
    title: "Earn the right to scale",
    category: "Retention and acquisition",
    readTime: "5 min",
    summary:
      "Study retention by cohort, measure the cost of acquiring paying customers, and expand only as delivery and cash can support it.",
    body: [
      "YC cautions against scaling before customers want the product and against growth that worsens poor unit economics. Product-market fit is a developing body of evidence about a particular offer and market. It has no universal conversion rate, retention percentage, or calendar deadline. Look for repeated use or renewal where the business model calls for it, willingness to pay, referrals, and a delivery process that can sustain the promise. An episodic service needs measures suited to its natural purchase cycle. A large audience or one successful launch does not establish repeatable demand.",
      "Group customers into cohorts by acquisition period and, when useful, segment or channel. Account retention for an original cohort is the share of those same accounts still active or paying at a stated later time. Exclude newly acquired accounts from that numerator, and define what 'active' means. Logo churn measures departing accounts; revenue churn measures revenue lost, so they are not interchangeable. A customer-count bridge should also distinguish new accounts, churned accounts, and reactivations. Compare cohorts at the same age to avoid making a younger group look healthier simply because it has had less time to leave.",
      "Customer acquisition cost divides the acquisition costs assigned to a channel or period by the new paying customers attributable to that work. State whether this includes sales salaries, founder sales time, creative work, tools, and agency fees. Match the spending window to the sales cycle; bookings arriving this week may result from effort months ago. With no new paying customers, report the spend and zero acquisitions; CAC is undefined rather than zero. Increasing spend can change the audience, competition for attention, and onboarding workload. Track incremental results and customer quality as well as total signups.",
      "A simple contribution-based lifetime value model divides average contribution per account per period by the account churn rate for the same period. It assumes stable contribution and constant churn over time, ignores discounting, and can be badly misleading for small or changing cohorts. Zero observed churn in a short trial does not imply an unlimited lifetime. Simple CAC payback divides acquisition cost by contribution per account-period and assumes that contribution continues. Early teams can report observed cohort contribution and unknown future value instead. Invest in growth while monitoring cash needs, service quality, and retention rather than chasing a universal LTV-to-CAC ratio.",
    ],
    example:
      "Suppose $1,200 of attributable acquisition spending brings 12 new paying shops. CAC is $100. At a constant $35 weekly contribution per account, simple payback is about 2.9 weeks before allowing for churn or collection delays. Before doubling the campaign, compare those shops' week-four retention and support needs with customers acquired through referrals.",
    formula:
      "Cohort account retention = original cohort accounts retained at time t / original cohort accounts; Period account churn = beginning-period accounts that leave / beginning-period accounts; Ending accounts = starting accounts + new accounts + reactivated accounts - churned accounts; CAC = attributable acquisition costs / attributable new paying customers; Simple CAC payback periods = CAC / positive contribution per account per period; Simplified undiscounted contribution LTV = average contribution per account per period / positive account churn rate per period, assuming stable contribution and constant churn. Use churn as a decimal and match periods.",
    tryThis:
      "Compare two acquisition channels using cost, new paying customers, cohort age, retention, and support hours. Choose a small next-week budget and define a pause condition if service quality or customer contribution deteriorates. Mark future LTV as unknown if the cohort is too immature to support the assumptions.",
    sources: cite("ycAdvice", "lean"),
  },
  {
    id: "team",
    title: "Build a team around the bottleneck",
    category: "People and operations",
    readTime: "4 min",
    summary:
      "Match roles to recurring work, include the full cost of hiring, and protect the team's ability to learn and deliver reliably.",
    body: [
      "A team creates value through complementary capabilities and clear decisions. Begin with the recurring work that is blocking customer outcomes: product delivery, acquisition, onboarding, support, or operations. Hiring a salesperson will not repair a product customers quickly abandon, and hiring an engineer will not automatically resolve an unclear buyer. Before committing to a role, identify the bottleneck, its frequency, the evidence behind it, and the work the person would own. YC's advice to remain small before product-market fit encourages preserving flexibility while these needs are still changing.",
      "Budget more than the headline wage. Employees can require employer taxes, benefits, recruiting, equipment, tools, and management time; contractors also need a defined scope, coordination, and review. Keep one-time recruiting and setup payments separate from recurring payroll in the cash forecast. New people usually consume onboarding time before they add independent capacity. A permanent hire, a limited contract, automation, and a narrower product promise create different combinations of cash commitment, continuity, flexibility, and retained knowledge. Compare those combinations against the actual work rather than treating headcount as progress.",
      "Agree who owns product priorities, spending decisions, customer commitments, and incident response. Founder discussions should include expectations about time, compensation, equity, vesting, and how disagreements or departures will be handled. Those arrangements deserve clear written agreements appropriate to the business. YC emphasizes open communication between cofounders; it is practitioner guidance rather than a guarantee against conflict. A useful weekly review names unresolved decisions, assigns an owner, and makes it possible to raise concerns before they turn into missed promises or personal resentment.",
      "Treat attention and energy as limited resources. Customer support, rework, handoffs, and meetings all compete with planned development time. Temporary overtime may finish an urgent task, but repeatedly planning more hours than people can sustain hides a capacity problem. YC explicitly recommends sleep, exercise, and time with friends and family. In your operating plan, reserve capacity for learning and recovery, monitor errors and delayed work, and reduce scope when commitments exceed available capacity. Clear priorities and reliable delivery are more useful signals than a permanently full task list.",
    ],
    example:
      "An onboarding contractor quotes $1,800 for a defined tool. A support employee would cost $1,200 each week plus setup costs and founder training time. The contractor may suit a bounded task; the employee may suit stable recurring support. Compare the cash schedule, quality risks, and remaining work before assuming either option frees the founder immediately.",
    formula:
      "Available task hours = planned working hours - onboarding hours - coordination hours - support hours - rework hours; Recurring employment cost per period = wages + employer taxes + benefits + recurring tools and overhead. Add recruiting, equipment, and other one-time payments separately when forecasting cash.",
    tryThis:
      "Allocate next week's actual available hours among delivery, customer learning, sales, support, and recovery. Find one recurring bottleneck. Compare a narrower promise, a contractor, and an employee, including their first four weeks of cash cost and onboarding time. Assign one owner and a measurable outcome to the chosen response.",
    sources: cite("ycAdvice", "breakEven"),
  },
  {
    id: "funding",
    title: "Finance the next evidence milestone",
    category: "Capital and ownership",
    readTime: "5 min",
    summary:
      "Choose financing around a specific use of funds, understand cash obligations and dilution, and separate fundraising from customer progress.",
    body: [
      "Start a funding decision with the uncertainty you need to resolve and the cash required to reach the next evidence milestone. That might be several paid renewals, a reliable delivery process, or a repeatable acquisition test. Estimate a buffer for delays and a downside case with lower receipts. Customer-funded growth preserves ownership but can limit speed and expose the team to delivery obligations. Debt creates interest and repayment commitments; equity exchanges part of the ownership and may carry control rights; grants can bring restrictions, application work, and uncertain timing. These options suit different cash flows and goals.",
      "A financing inflow increases cash but is not customer revenue. Keep it separate when calculating operating burn and evaluating demand. A rough runway calculation assumes a stable future rate of net cash use; hiring, annual bills, delayed collections, and debt service can change that rate. Fundraising also consumes founder attention and may take longer than planned. YC warns that valuation is not equivalent to success and advises founders to return their attention to the business after raising. Plan for a smaller or later raise as well as the hoped-for outcome.",
      "For a simple priced equity round, post-money valuation equals pre-money valuation plus the new investment. The new investor's ownership is investment divided by post-money valuation. This teaching calculation assumes no converting securities, option-pool changes, fees affecting the transaction, or other simultaneous share changes. Existing holders retain their previous ownership fraction multiplied by the pre-money share of post-money value. A headline percentage still leaves questions about board control, voting rights, liquidation preferences, and future dilution. Inspect the full capitalization and terms before comparing offers.",
      "YC's SAFE is a contract for rights to future equity, with conversion governed by its terms. A valuation cap and a discount affect conversion pricing; a cap should not be treated as a guaranteed future priced valuation. YC's post-money forms make ownership calculations more transparent, but later priced-round money and option grants can still dilute existing holders. Different forms and jurisdictions have different assumptions. For a financing decision, model the actual instrument, intended raise, and next round together, then ask whether the cash buys useful evidence and a business the founders want to operate.",
    ],
    example:
      "In a simplified priced round, a $50,000 investment at a $200,000 pre-money valuation creates a $250,000 post-money valuation. The investor owns 20% and existing holders together retain 80%, assuming no other capitalization changes. If $24,000 of unrestricted cash funds $3,000 of weekly net burn, current runway is about eight weeks; adding $1,000 of weekly spending reduces it to six weeks before the investment arrives.",
    formula:
      "Simple priced-round post-money valuation = pre-money valuation + new investment; New investor ownership = new investment / post-money valuation; Existing holder's new ownership = prior ownership * pre-money valuation / post-money valuation. These formulas exclude SAFEs, notes, option-pool changes, and other simultaneous capitalization changes; Approximate runway in weeks = unrestricted cash / positive weekly net cash burn, assuming that burn persists.",
    tryThis:
      "Compare bootstrapping, debt, and a simple equity raise for one four-week evidence milestone. List cash available, payment obligations, ownership or control changes, restrictions, and founder time. Reforecast with receipts 30% lower and financing two weeks later. Decide which commitments remain affordable before the money arrives.",
    sources: cite("safe", "ycAdvice", "breakEven"),
  },
  {
    id: "responsibility",
    title: "Scale a business people can trust",
    category: "Ethics and responsible growth",
    readTime: "4 min",
    summary:
      "Make customer choice, privacy, truthful reporting, and sustainable work part of the business model and its growth boundaries.",
    body: [
      "Every business model distributes benefits, costs, and risks among customers, workers, partners, investors, and people outside the transaction. Identify those effects before expanding. Ask who can understand the terms, decline an offer, obtain help, or challenge a mistake, and who bears the consequences when delivery fails. Responsible decisions include clear prices, accurate claims, accessible support, and realistic commitments to staff and suppliers. Ethical boundaries remain relevant even when a harmful tactic would increase short-term revenue or appears unlikely to receive a penalty.",
      "The FTC's report on dark patterns describes practices that obscure or manipulate choice, including disguised advertising, hard-to-cancel subscriptions, hidden terms or fees, and misleading data-sharing prompts. Audit the entire customer journey rather than only its signup conversion. Make recurring charges and material limits visible before commitment, explain paid endorsements, and provide a clear cancellation route. An experiment that improves conversion by confusing people produces a different result from improving the offer. Measure complaints, mistaken purchases, refunds, and cancellation completion alongside sales.",
      "The FTC's security guidance begins with deliberate choices about what information a business collects, how long it retains it, and who can access it. Collect only what is needed for a defined purpose, restrict access, protect stored information, and check service providers. A data partnership should be evaluated against customer expectations, existing promises, required permissions, and applicable obligations. Aggregating data does not automatically prevent identification. Include security work and incident response in the operating budget; collecting unnecessary sensitive information creates exposure even before a breach occurs.",
      "Use honest reporting inside the company as well as outside it. Separate paid revenue from nonbinding interest, show the assumptions behind forecasts, disclose material service limitations, and give team members a workable way to raise concerns. Review customer harm, workload, cash, and evidence together before approving faster growth. Foundry is a fictional learning environment: its outcomes illustrate selected assumptions and tradeoffs. They do not estimate the likelihood of a real business succeeding. A useful debrief explains why a decision was justified by the evidence and how uncertainty or stakeholder effects should change the next action.",
    ],
    example:
      "A sponsor offers a fictional $5,000 for named customer booking histories. That payment would extend runway, but sharing the histories could violate customer expectations, promises, or applicable obligations. Alternatives include declining the offer or exploring a genuinely optional, limited partnership after checking permissions and identification risks. The cash benefit does not remove the need to respect those boundaries.",
    tryThis:
      "Audit one growth proposal from the customer's and worker's perspectives. Check the full price, cancellation path, data collected, claims made, access needs, and workload. Identify one change you would require before launch, one measure of possible harm, and one condition under which you would stop the proposal despite higher projected revenue.",
    sources: cite("darkPatterns", "security", "ycAdvice"),
  },
];
