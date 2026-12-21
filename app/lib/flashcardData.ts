// BIOL 300 flashcards.
//
// Adapted from a student-made Anki deck and rewritten in formal course
// language (Whitlock & Schluter). Image-only and image-occlusion cards were
// rewritten as text or left out.
//
// Format, parsed below:
//   ## 7 | Chapter title          a chapter of concept cards (Whitlock & Schluter)
//   ## choosing | Title           test-choice cards; each question is tagged Q[ch]:
//   ## r | Title                  R code cards; each question is tagged Q[ch]:
//   Q: front of card (one line)
//   A: back of card (may continue over several lines)
//   C: back of card that is R code (rendered in monospace; typed in before revealing)
//   P: plot-kind  after a C: answer, shows a sketch of the graph that code draws
// Inline math goes between $...$ (KaTeX). Lines starting "- " are bullets.

export type CardKind = "concept" | "choosing" | "r";

// R output sketches (R code cards) and diagrams (concept cards about graphs).
export type RPlotKind =
  | "gg-histogram" | "gg-bar" | "gg-boxplot" | "gg-scatter" | "gg-scatter-minimal"
  | "base-hist" | "qqnorm" | "mosaic" | "residual";
export type IllustrationKind =
  | "ill-bar-vs-hist" | "ill-two-categorical" | "ill-cat-num" | "ill-two-numerical"
  | "ill-shapes" | "ill-skew" | "ill-bimodal" | "ill-cdf" | "ill-mean-median" | "ill-boxplot"
  | "ill-qq" | "ill-residual-good" | "ill-residual-bad" | "ill-interaction" | "ill-influential"
  | "ill-ancova" | "ill-correlation";
export type PlotKind = RPlotKind | IllustrationKind;

export interface Flashcard {
  id: string;
  chapter: number;
  kind: CardKind;
  front: string;
  back: string;
  code?: boolean;
  plot?: PlotKind;   // R cards that draw a graph: a sketch of that graph is shown on the back
}

export interface FlashcardChapter {
  chapter: number;
  title: string;
}

const DECK = String.raw`
## 1 | Statistics and samples
Q: What is statistics?
A: The study of methods to describe and measure aspects of nature from samples, and to quantify the uncertainty of those measurements: how far an estimate is likely to depart from the truth.

Q: Population
A: The entire collection of individual units that is of interest to a researcher.

Q: Parameter
A: A quantity describing a characteristic of a population (e.g. the population mean $\mu$). Parameters are constants.

Q: Estimate
A: A quantity calculated from a sample that is used to infer the value of a population parameter. Because samples vary, estimates are random variables.

Q: Population parameters are ____, whereas sample estimates are ____.
A: Constants; random variables.

Q: Sample of convenience
A: A collection of individuals that happen to be available at the time. Such samples are prone to bias.

Q: Volunteer bias
A: Bias that arises because people who volunteer for a study tend to differ, on average, from the population of interest.

Q: Variable
A: Any characteristic or measurement that differs from individual to individual within a population.

Q: Data
A: Measurements of one or more variables made on a collection of individuals.

Q: Response vs. explanatory variable
A: The response (dependent) variable is the outcome being predicted or affected. The explanatory (independent) variable is used to predict or explain it.

Q: What are the properties of a good sample?
A: - Each individual has an equal chance of being selected
- Individuals are selected independently
- The sample is sufficiently large

Q: What two properties define a random sample?
A: Every individual has the same probability of being included, and individuals are selected independently of one another.

Q: Independent sampling
A: The chance that an individual is included in the sample does not depend on which other individuals are included. In probability terms, observations are not independent when one observation changes what we should expect about another: $\Pr[A \mid B] \neq \Pr[A]$.

Q: Give an example of non-independent sampling.
A: - Catching one fish disturbs the water and changes whether other fish are caught
- Surveying several people from the same household, whose responses are similar because of a shared environment
- Measuring the same individual repeatedly over time

Q: Bias
A: A systematic tendency of a measurement process to over- or underestimate the true value of a population characteristic.

Q: Sampling error
A: The chance difference between an estimate and the population parameter being estimated, caused by sampling. It does not include bias.

Q: Bias vs. error
A: Bias is a systematic discrepancy, tending in one direction, between an estimate and the true value. Error is a random discrepancy that does not tend in any direction.

Q: What are the four reasons an estimate can differ from the parameter?
A: Measurement bias, measurement error, sampling bias and sampling error. These sources are not mutually exclusive; several can act at once.

Q: Accuracy vs. precision
A: An accurate (unbiased) estimate is correct on average. A precise estimate gives similar values when the process is repeated (low sampling error).

Q: Larger samples have ____ sampling error.
A: Smaller.

Q: Observational vs. experimental study
A: In an experimental study the researcher randomly assigns treatments to individuals. In an observational study the researcher does not control the assignment.

Q: Confounding variable
A: An unmeasured variable that may cause changes in both the explanatory and the response variable, creating a misleading association between them.

Q: What are the two types of variable, and their subtypes?
A: - **Categorical:** nominal (no inherent order) or ordinal (ordered categories)
- **Numerical:** discrete (counts) or continuous (measurements)

Q: Categorical variable
A: A variable describing membership in a category or group. Its values are qualitative and have no magnitude on a numerical scale.

Q: Numerical variable
A: A variable whose values are quantitative and have magnitude, such as counts, dimensions, angles, rates and percentages.

Q: Discrete vs. continuous numerical variables
A: Discrete variables take indivisible values and are counted (e.g. number of limbs). Continuous variables can take any value in a range and are measured (e.g. height).

## 2 | Displaying data
Q: When do you use a bar graph vs. a histogram?
A: A bar graph shows the frequency distribution of a categorical variable. A histogram shows the frequency distribution of a numerical variable.
P: ill-bar-vs-hist

Q: Which graphs show an association between two categorical variables?
A: A contingency table, a grouped bar graph, or a mosaic plot.
P: ill-two-categorical

Q: Which graphs show an association between a categorical and a numerical variable?
A: Multiple histograms, strip charts, violin plots, or box plots. A bar graph of means is a poor choice because it hides the spread of the data.
P: ill-cat-num

Q: Which graph shows an association between two numerical variables?
A: A scatter plot. A line graph is used instead when the observations have a natural order, such as time.
P: ill-two-numerical

Q: Describing the shape of a frequency distribution
A: - **Symmetric:** the two halves are mirror images
- **Skewed:** asymmetric, with one tail longer than the other
- **Unimodal or bimodal:** one peak or two peaks
P: ill-shapes

Q: Right-skewed vs. left-skewed
A: Skew is named for the longer tail. A right-skewed (positively skewed) distribution has a long tail toward large values; a left-skewed distribution has a long tail toward small values.
P: ill-skew

Q: What might a bimodal distribution indicate?
A: That the sample mixes two different groups, such as two sexes, ages or species, each with its own peak.
P: ill-bimodal

## 3 | Describing data
Q: What are the two most common descriptions of a frequency distribution?
A: Location (central tendency) and spread (width).

Q: Mean, median and mode
A: The mean is the sum of the observations divided by n. The median is the middle observation of the ordered data (the average of the two middle values if n is even). The mode is the most frequent value.

Q: Which is more sensitive to outliers: the mean or the median?
A: The mean. The median is robust to outliers.

Q: Measures of spread
A: Range, interquartile range, variance, standard deviation and coefficient of variation.

Q: Why is the range a poor measure of spread?
A: Small samples tend to give smaller ranges than large samples, so the sample range is a biased estimator of the population range.

Q: Interquartile range (IQR)
A: The difference between the third and first quartiles: $\text{IQR} = Q_3 - Q_1$. It spans the middle 50% of the data.

Q: Sample variance
A: $s^2 = \dfrac{\sum (Y_i - \bar{Y})^2}{n-1}$
The population variance is $\sigma^2 = \dfrac{\sum (Y_i - \mu)^2}{N}$.

Q: Standard deviation
A: The square root of the variance: $s = \sqrt{s^2}$ for a sample, $\sigma = \sqrt{\sigma^2}$ for a population. It is in the same units as the data.

Q: Why are deviations squared when calculating the variance?
A: Squaring makes every deviation positive so they do not cancel out, and it gives extra weight to observations far from the mean.

Q: Coefficient of variation (CV)
A: $CV = 100\% \times \dfrac{s}{\bar{Y}}$
It expresses the standard deviation relative to the mean, so variability can be compared between variables with different units or very different means.

Q: Adding a constant $c$ to every observation changes the mean and variance how?
A: The mean increases by $c$; the variance and standard deviation are unchanged.

Q: Multiplying every observation by a constant $c$ changes the mean and variance how?
A: The mean is multiplied by $c$, the standard deviation by $|c|$, and the variance by $c^2$. This matters when converting units.

Q: Quantiles and percentiles
A: Quantiles divide ordered data into equal parts. The 0.5 quantile is the median. Percentiles are quantiles expressed in hundredths (the 75th percentile is the 0.75 quantile).

Q: How do you find the 75th percentile of a sample by hand?
A: Calculate $j = 0.75\,n$. If $j$ is not an integer, round it up and take that observation in the ordered data. If $j$ is an integer, average the $j$th and $(j+1)$th observations.

Q: Cumulative distribution function (CDF)
A: A graph showing, for each value, the proportion of observations less than or equal to it. It shows every quantile at once; the median is where the CDF reaches 0.5.
P: ill-cdf

Q: 68–95–99.7 rule
A: For a normal distribution, about 68%, 95% and 99.7% of values lie within 1, 2 and 3 standard deviations of the mean.

Q: How do the mean and median compare in a skewed distribution?
A: The mean is pulled toward the long tail. In a right-skewed distribution the mean is greater than the median; in a left-skewed distribution it is less.
P: ill-mean-median

Q: How is a box plot constructed?
A: - The box spans the first to third quartile (the IQR)
- A line inside the box marks the median
- Whiskers extend to the most extreme values within 1.5 × IQR of the box
- Points beyond the whiskers are plotted individually as possible outliers
P: ill-boxplot

Q: Outlier
A: An observation well outside the range of most other values. In a box plot, a value more than 1.5 × IQR beyond the first or third quartile.
P: ill-boxplot

## 4 | Estimating with uncertainty
Q: Pseudoreplication
A: The error of treating non-independent measurements as if they were independent replicates.

Q: You take 10 pulse measurements from each of 6 mountain climbers (60 measurements). What is n?
A: $n = 6$. The independent units are the climbers, not the measurements.

Q: Six climbers each give the same number of repeated measurements. If you wrongly treat all measurements as independent, which statistics change?
A: The mean is unchanged, but the standard deviation and especially the standard error are wrong. The SE is too small because n is inflated.

Q: One subject gives 55 measurements and five subjects give one each. Which statistics are affected by treating all 60 as independent?
A: The mean, standard deviation and standard error are all distorted, because one individual dominates the data.

Q: Sampling distribution
A: The probability distribution of an estimate across all possible samples of a given size from a population.

Q: Standard error of an estimate
A: The standard deviation of its sampling distribution. It predicts the typical size of the sampling error.

Q: Standard error of the mean
A: $\sigma_{\bar{Y}} = \dfrac{\sigma}{\sqrt{n}}$
Because $\sigma$ is rarely known, it is estimated by $SE_{\bar{Y}} = \dfrac{s}{\sqrt{n}}$.

Q: How does the spread of sample means change with sample size and with population SD?
A: Variation among sample means decreases as n increases and increases as the population standard deviation increases.

Q: As sample size increases, what happens to the sample mean, the sample SD and the SE of the mean?
A: The sample mean and sample SD get closer to their population values (they do not systematically rise or fall). The standard error decreases.

Q: Besides $\bar{Y}$, what do you need to judge how far $\bar{Y}$ might be from $\mu$?
A: The sample size and a measure of spread such as the standard deviation.

Q: Confidence interval
A: A range of values that is likely to contain the population parameter. Values inside a 95% CI are plausible given the data; values outside are implausible.

Q: How should a 95% confidence interval be interpreted?
A: "We are 95% confident that the population mean lies within this interval." Over many samples, 95% of intervals constructed this way would contain $\mu$. It is not a 95% probability for one particular interval.

Q: 2SE rule of thumb
A: The interval from $\bar{Y} - 2SE$ to $\bar{Y} + 2SE$ is a rough 95% confidence interval for the mean. It assumes the population is roughly normal or the sample is large.

Q: Law of large numbers
A: The larger the sample, the closer an estimate is likely to be to the true value.

## 5 | Probability
Q: Probability
A: The proportion of times an event would occur if the same process were repeated over and over again (its true relative frequency).

Q: Proportion
A: The fraction of individuals in a sample or population that have a particular attribute.

Q: Mutually exclusive events
A: Events that cannot both occur: $\Pr[A \text{ and } B] = 0$.

Q: Probability distribution
A: A list or function giving the probability of every possible value of a random variable.

Q: Addition rule for mutually exclusive events
A: $\Pr[A \text{ or } B] = \Pr[A] + \Pr[B]$

Q: General addition principle
A: $\Pr[A \text{ or } B] = \Pr[A] + \Pr[B] - \Pr[A \text{ and } B]$
The overlap is subtracted so it is not counted twice.

Q: Independent events
A: Two events are independent if the occurrence of one gives no information about whether the other will occur: $\Pr[A \text{ and } B] = \Pr[A] \times \Pr[B]$.

Q: Probability of "not" an event
A: $\Pr[\text{not } A] = 1 - \Pr[A]$

Q: Probability of at least one success in $n$ independent trials
A: $\Pr[\text{at least one}] = 1 - \Pr[\text{none}] = 1 - (1-p)^n$

Q: Conditional probability
A: $\Pr[A \mid B] = \dfrac{\Pr[A \text{ and } B]}{\Pr[B]}$
The probability of A given that B has occurred.

Q: General multiplication rule
A: $\Pr[A \text{ and } B] = \Pr[B] \times \Pr[A \mid B]$

Q: Law of total probability
A: $\Pr[X] = \sum_{Y} \Pr[Y]\,\Pr[X \mid Y]$
Sum over all mutually exclusive possibilities for Y.

Q: Bayes' theorem
A: $\Pr[A \mid B] = \dfrac{\Pr[B \mid A]\,\Pr[A]}{\Pr[B]}$
The denominator is usually found with the law of total probability.

## 6 | Hypothesis testing
Q: Hypothesis vs. statistical hypothesis
A: A hypothesis is a proposed, testable explanation for a phenomenon. A statistical hypothesis is a formal claim about a population parameter.

Q: Null hypothesis ($H_0$)
A: A specific statement about a population parameter made for the purpose of argument, usually that there is no effect or no difference.

Q: Alternative hypothesis ($H_A$)
A: All other possible parameter values except the one stated in the null hypothesis.

Q: Null distribution
A: The probability distribution of a test statistic when samples are drawn from a population in which the null hypothesis is true.

Q: P-value
A: The probability of obtaining data as extreme as, or more extreme than, the observed data, assuming the null hypothesis is true.

Q: Significance level ($\alpha$)
A: The probability used as the criterion for rejecting the null hypothesis. If $P \le \alpha$, $H_0$ is rejected. Usually $\alpha = 0.05$.

Q: Critical value
A: The value of a test statistic that marks the boundary of the rejection region: the value at which $P = \alpha$. A test statistic beyond it gives $P < \alpha$.

Q: One-tailed vs. two-tailed tests: which is more conservative?
A: The two-tailed test. It splits $\alpha$ between both tails, so a larger deviation is needed to reject $H_0$. Two-tailed tests are the default unless only one direction is biologically possible or relevant.

Q: Type I error
A: Rejecting a true null hypothesis (a false positive). Its probability is $\alpha$ and does not depend on sample size.

Q: Type II error
A: Failing to reject a false null hypothesis (a false negative). Its probability is $\beta$, which decreases as sample size increases.

Q: Power
A: The probability that a test rejects a false null hypothesis: $\text{Power} = 1 - \beta$. Power increases with sample size and effect size.

Q: Why not set $\alpha$ very low?
A: Reducing the Type I error rate increases the Type II error rate, lowering power to detect real effects.

Q: Why do we never "accept" the null hypothesis?
A: A non-significant result may reflect a small sample, a subtle effect or low power. Absence of evidence is not evidence that $H_0$ is true; we "fail to reject" it.

Q: Why do we not "accept the alternative hypothesis" either?
A: Rejecting $H_0$ shows the data are inconsistent with the null but does not prove $H_A$. We say we "reject the null hypothesis in favour of the alternative."

Q: How do hypothesis tests relate to confidence intervals?
A: If a two-sided test rejects $H_0$ at level $\alpha$, the null value lies outside the $(1-\alpha)$ confidence interval, and vice versa.

Q: Effect size
A: A quantitative measure of the magnitude of a phenomenon, giving a standardised way to judge the strength or importance of a relationship or difference.

Q: Statistical significance vs. biological importance
A: Statistical significance means the data would be unlikely if $H_0$ were true. Biological importance means the effect is large enough to matter. They are not the same thing.

Q: How can a result be statistically significant but biologically unimportant?
A: With a very large sample, even a tiny effect can give $P < 0.05$. Report the effect size and its confidence interval so readers can judge whether it matters.

Q: How can an important effect be non-significant?
A: With a small sample or high variability, power is low, so a real and sizeable effect may not reach $P < 0.05$. A wide confidence interval signals this.

Q: What does a P-value not tell you?
A: It is not the probability that $H_0$ is true, and it does not measure the size or importance of an effect.

## 7 | Analyzing proportions
Q: Binomial distribution
A: The probability distribution of the number of successes in a fixed number of independent trials, each with the same probability of success $p$.

Q: Binomial formula
A: $\Pr[X] = \binom{n}{X}\,p^X(1-p)^{n-X}$
for $X$ successes in $n$ trials with success probability $p$.

Q: Binomial coefficient
A: $\binom{n}{X} = \dfrac{n!}{X!\,(n-X)!}$
The number of ways to choose $X$ objects from $n$ distinct objects without regard to order.

Q: Permutation vs. combination
A: A permutation counts arrangements where order matters. A combination counts selections where order does not matter.

Q: Mean and variance of the number of successes in a binomial distribution
A: Mean $= np$; variance $= np(1-p)$.

Q: Sample proportion
A: $\hat{p} = \dfrac{X}{n}$
It estimates the population proportion of successes.

Q: Sampling distribution of $\hat{p}$
A: It is the binomial distribution with each value of X divided by n. Its mean is $p$ (so $\hat{p}$ is unbiased) and its standard deviation is $\sigma_{\hat{p}} = \sqrt{\dfrac{p(1-p)}{n}}$.

Q: Standard error of a proportion
A: $SE_{\hat{p}} = \sqrt{\dfrac{\hat{p}(1-\hat{p})}{n-1}}$

Q: Agresti–Coull confidence interval for a proportion
A: Let $p' = \dfrac{X+2}{n+4}$. The 95% CI is
$p' - Z\sqrt{\dfrac{p'(1-p')}{n+4}} < p < p' + Z\sqrt{\dfrac{p'(1-p')}{n+4}}$, with $Z = 1.96$.

Q: Binomial test: purpose and hypotheses
A: Tests whether a population proportion matches a null expectation $p_0$.
$H_0$: the proportion of successes in the population is $p_0$.
$H_A$: the proportion of successes is not $p_0$.

Q: Binomial test summary
A: - Variables: one categorical variable with two categories
- Test statistic: the observed number of successes X
- P-value (by hand): add the probabilities in the tail containing the observation, then multiply by 2 (cap at 1)

Q: How do you compute a binomial test P-value by hand?
A: 1. Find the expectation $np_0$.
2. If the observed X is above it, sum $\Pr[X]$ to $\Pr[n]$; if below, sum $\Pr[0]$ to $\Pr[X]$.
3. Multiply the tail sum by 2 for a two-sided test.

Q: When should you use a binomial test vs. a χ² goodness-of-fit test for a proportion?
A: With a small sample (in this course, n ≤ 9) the binomial test is done by hand and gives an exact P-value. With a larger sample the χ² goodness-of-fit test approximates it and is much easier by hand, but only gives a P-value range from the table.

## 8 | Fitting probability models
Q: Degrees of freedom
A: The number of values in the final calculation of a statistic that are free to vary; a measure of how much independent information goes into an estimate.

Q: χ² goodness-of-fit test
A: Compares observed frequency data to the frequencies expected under a probability model.

Q: Hypotheses for a χ² goodness-of-fit test
A: $H_0$: the data come from a population with the specified probability distribution.
$H_A$: the data come from a population with a different distribution.

Q: χ² test statistic
A: $\chi^2 = \sum \dfrac{(\text{Observed} - \text{Expected})^2}{\text{Expected}}$
It equals 0 when observed and expected match, and grows as they diverge.

Q: Degrees of freedom for a χ² goodness-of-fit test
A: df = (number of categories) − (number of parameters estimated from the data) − 1

Q: NHL birth months are compared with Canadian birth frequencies. What is df?
A: $12 - 0 - 1 = 11$ (no parameters are estimated from the data).

Q: Is the χ² goodness-of-fit test one-tailed or two-tailed?
A: Upper-tailed. Any departure from expectation, in either direction, increases $\chi^2$, so only the right tail of the χ² distribution is used.

Q: What should a χ² goodness-of-fit result report?
A: The test statistic, df, the P-value (as precisely as possible), its comparison with $\alpha$, the decision about $H_0$, and a conclusion in biological context.
e.g. "$\chi^2 = 36.5$, df = 11, $P < 0.001$; we reject $H_0$ and conclude that NHL players' birth months differ from those of the general population."

Q: Assumptions of the χ² goodness-of-fit test
A: - Random sample
- No more than 20% of categories have expected frequencies below 5
- No category has an expected frequency below 1

Q: What can you do if expected frequencies are too small for a χ² test?
A: Combine categories (adjacent categories, if they are ordered) and reduce the df accordingly, or use a resampling method.

Q: Is the χ² distribution discrete or continuous?
A: Continuous. The binomial and Poisson distributions are discrete.

Q: Which probability models can be tested with a χ² goodness-of-fit test?
A: Proportional models for categorical variables, and discrete distributions such as the binomial or Poisson for counts.

Q: Poisson distribution
A: Describes the number of independent events occurring in a block of time or space, when events occur independently and with equal probability at every point.

Q: Poisson probability formula
A: $\Pr[X] = \dfrac{e^{-\mu}\mu^X}{X!}$
where $\mu$ is the mean number of events per block.

Q: How is $\mu$ estimated for a Poisson goodness-of-fit test?
A: As the sample mean number of events per block: $\bar{X} = \dfrac{\sum X_i}{n}$ (total events ÷ number of blocks).

Q: Hypotheses for a Poisson goodness-of-fit test
A: $H_0$: the number of events per unit follows a Poisson distribution.
$H_A$: it does not follow a Poisson distribution.

Q: Degrees of freedom for a Poisson goodness-of-fit test
A: Usually df = (number of categories) − 1 − 1, because the mean is estimated from the data.

Q: Variance of a Poisson distribution
A: It equals the mean: $\sigma^2 = \mu$. A variance much larger than the mean suggests clumping; much smaller suggests regular spacing.

## 9 | Contingency analysis
Q: Contingency analysis
A: Tests whether two or more categorical variables are independent. The two main methods are the χ² contingency test and Fisher's exact test.

Q: Hypotheses for a χ² contingency test
A: $H_0$: the two categorical variables are independent.
$H_A$: they are not independent.
e.g. $H_0$: infection with *T. gondii* does not affect the probability of a car accident.

Q: Expected frequency in a contingency table
A: $\text{Expected} = \dfrac{(\text{row total})(\text{column total})}{\text{grand total}}$

Q: Degrees of freedom for a χ² contingency test
A: df = (number of rows − 1)(number of columns − 1)

Q: Assumptions of the χ² contingency test
A: - Random sample
- No expected frequency below 1
- No more than 20% of cells with expected frequencies below 5

Q: Fisher's exact test
A: A contingency test that makes no assumption about the size of expected frequencies. It is usually run in software because it is cumbersome by hand.

Q: Odds
A: $O = \dfrac{p}{1-p}$
The probability of success divided by the probability of failure.

Q: Odds ratio
A: $OR = \dfrac{O_1}{O_2}$
The odds of the outcome in group 1 divided by the odds in group 2. OR = 1 means equal odds; OR > 1 means higher odds in group 1; OR < 1 means lower odds in group 1.

Q: Shortcut for the odds ratio from a 2×2 table
A: $OR = \dfrac{a\,d}{b\,c}$
where a and b are the outcome and non-outcome counts in group 1, and c and d are those in group 2.

## 10 | The normal distribution
Q: Central limit theorem
A: The sum or mean of a large number of measurements randomly sampled from any population is approximately normally distributed.

Q: Properties of the normal distribution
A: A continuous, symmetric, bell-shaped distribution with total area 1. Its mean, median and mode are equal, and it is fully described by $\mu$ and $\sigma$.

Q: What fraction of a normal distribution lies within 1.96 SD of the mean?
A: 95%.

Q: Standard normal distribution
A: The normal distribution with mean 0 and standard deviation 1. Its values are called Z-scores (standard normal deviates).

Q: Converting to a Z-score
A: $Z = \dfrac{Y - \mu}{\sigma}$
Z gives how many standard deviations a value lies from the mean.

Q: What does the standard normal table give?
A: The probability $\Pr[Z > z]$ in the upper tail.

Q: Symmetry of the standard normal
A: $\Pr[Z > z] = \Pr[Z < -z]$

Q: If a variable is normally distributed, how are its sample means distributed?
A: Also normally, with mean $\mu$ and standard deviation $\sigma_{\bar{Y}} = \sigma/\sqrt{n}$.

Q: Converting a sample mean to Z
A: $Z = \dfrac{\bar{Y} - \mu}{\sigma/\sqrt{n}}$
Z = 0 when the sample mean equals $\mu$; Z = ±1 when it lies one standard error above or below.

## 11 | Inference for a normal population
Q: Student's t-distribution
A: Describes the distribution of sample means around $\mu$ when the population SD is unknown and must be estimated from the data.

Q: t statistic for a sample mean
A: $t = \dfrac{\bar{Y} - \mu}{SE_{\bar{Y}}}$
It follows a t-distribution with $n - 1$ degrees of freedom.

Q: How does the t-distribution compare with the standard normal?
A: It has fatter tails. As the degrees of freedom increase, it approaches the standard normal distribution.

Q: 95% confidence interval for a mean
A: $\bar{Y} - t_{0.05(2),\,df}\,SE_{\bar{Y}} < \mu < \bar{Y} + t_{0.05(2),\,df}\,SE_{\bar{Y}}$, with $df = n - 1$.

Q: Notation $t_{0.05(2),\,df}$
A: The critical value of t that leaves a total of 0.05 in both tails combined (0.025 in each), for the given df.

Q: How do one- and two-tailed critical values of t relate?
A: The two-tailed critical value for $\alpha = 0.05$ equals the one-tailed critical value for $\alpha = 0.025$.

Q: One-sample t-test
A: Compares the mean of a random sample from a normal population with the population mean proposed in a null hypothesis, $\mu_0$.

Q: One-sample t-test: test statistic and df
A: $t = \dfrac{\bar{Y} - \mu_0}{s/\sqrt{n}}$, with $df = n - 1$.

Q: Hypotheses for a one-sample t-test
A: $H_0$: the population mean is $\mu_0$.
$H_A$: the population mean is not $\mu_0$.

Q: Assumptions of the one-sample t-test
A: The sample is random and the variable is normally distributed in the population.

Q: Robust
A: A method is robust if its results are not sensitive to modest departures from its assumptions.

## 12 | Comparing two means
Q: Paired design
A: Each unit in one group is matched with one unit in the other, and the members of each pair share much in common except the treatment.

Q: Paired vs. two-sample designs
A: Paired designs control for much of the extraneous variation between units, giving more power. Two-sample designs are more common when pairing is impossible.

Q: How are the two groups compared in a paired t-test?
A: Using the mean of the differences, $\bar{d}$, between the two members of each pair.

Q: Paired t-test: sample size and df
A: n is the number of pairs, not the number of individuals; $df = n_{\text{pairs}} - 1$.

Q: Paired t-test: test statistic
A: $t = \dfrac{\bar{d} - \mu_{d0}}{SE_{\bar{d}}}$, with $SE_{\bar{d}} = \dfrac{s_d}{\sqrt{n}}$ and $\mu_{d0}$ usually 0.

Q: Hypotheses for a paired t-test
A: $H_0$: the mean difference is zero ($\mu_d = 0$).
$H_A$: the mean difference is not zero ($\mu_d \neq 0$).

Q: Assumptions of the paired t-test
A: Pairs are a random sample, and the differences are normally distributed. The individual measurements need not be normal.

Q: Two-sample t-test
A: Compares the means of two independent groups: $t = \dfrac{\bar{Y}_1 - \bar{Y}_2}{SE_{\bar{Y}_1 - \bar{Y}_2}}$, with $df = n_1 + n_2 - 2$.

Q: Pooled sample variance
A: $s_p^2 = \dfrac{df_1 s_1^2 + df_2 s_2^2}{df_1 + df_2}$

Q: Standard error of the difference between two means
A: $SE_{\bar{Y}_1 - \bar{Y}_2} = \sqrt{s_p^2\left(\dfrac{1}{n_1} + \dfrac{1}{n_2}\right)}$

Q: Confidence interval for the difference between two means
A: $(\bar{Y}_1 - \bar{Y}_2) \pm t_{\alpha(2),\,df}\,SE_{\bar{Y}_1 - \bar{Y}_2}$, with $df = n_1 + n_2 - 2$.

Q: Hypotheses for a two-sample t-test
A: $H_0$: $\mu_1 = \mu_2$ (equivalently $\mu_1 - \mu_2 = 0$).
$H_A$: $\mu_1 \neq \mu_2$.

Q: Assumptions of the two-sample t-test
A: Both samples are random, both populations are normally distributed, and the two populations have equal variances.

Q: Welch's t-test
A: Compares two means when the population variances are unequal. Use it when the SDs differ by more than about threefold (variances by more than about tenfold). When variances are similar, the two-sample t-test has more power.

Q: Levene's test
A: Tests whether two or more populations have equal variances ($H_0$: the variances are equal). It is preferred to the F-test, which is very sensitive to non-normality.

Q: What is the fallacy of indirect comparison?
A: Concluding that two groups differ because one is significantly different from a reference and the other is not. A difference in significance is not a significant difference; the groups must be compared directly.

## 13 | Handling violations of assumptions
Q: Ways to detect departures from normality
A: Histograms, normal quantile (QQ) plots, formal tests such as Shapiro–Wilk, and previous data or theory.

Q: Normal quantile plot
A: A plot of each observation against the value expected for it under a normal distribution. Normally distributed data fall roughly on a straight line.
P: ill-qq

Q: Shapiro–Wilk test
A: Tests whether data come from a normal distribution.
$H_0$: the population is normally distributed. $H_A$: it is not.

Q: Why is the Shapiro–Wilk test a poor guide on its own?
A: With small samples it has little power to detect non-normality. With large samples it can reject normality even when t-tests are still valid because of the central limit theorem.

Q: Options when assumptions are violated (roughly in order)
A: 1. Proceed anyway if samples are large (parametric tests are robust)
2. Transform the data
3. Permutation test
4. Bootstrapping
5. Rank-based non-parametric tests

Q: When can you ignore a violation of normality?
A: When samples are large and the deviation is not severe, because sample means are then approximately normal. As a rough guide, n > 50 per group.

Q: Data transformation
A: Changing each data point by the same mathematical formula, such as a log or square root.

Q: Requirements of a valid transformation
A: It is applied to every observation, each original value maps to exactly one transformed value, and it is monotonic (order is preserved).

Q: When is a log transformation useful?
A: When the variable results from multiplying or dividing components, when the distribution is right-skewed, or when groups with larger means have larger variances.

Q: How do you compute a confidence interval with log-transformed data?
A: Log-transform each observation, compute the mean, SD and CI on the transformed scale, then back-transform the interval limits.

Q: Rules for transforming data
A: The transformation must be defined for all data (e.g. no log of zero or negative values), the results must remain biologically interpretable, and you must not keep trying transformations until P < 0.05.

Q: Permutation test
A: Generates a null distribution by randomly reassigning the observed values among groups many times and recomputing the test statistic each time.

Q: Assumptions of permutation tests
A: Random samples. When comparing means or medians, the variable must have the same distribution shape in each population.

Q: Power of permutation tests
A: Lower than parametric tests with small samples, similar with large samples, and generally higher than rank-based tests.

Q: Mann–Whitney U test
A: A non-parametric test comparing the distributions of two groups using the ranks of the data. It is the rank-based alternative to the two-sample t-test.

Q: Hypotheses and assumptions of the Mann–Whitney U test
A: $H_0$: the two groups have the same distribution. $H_A$: they differ.
Assumption: both samples are random. When used to compare medians, the distributions must have the same shape.

## 14 | Designing experiments
Q: What are the two main goals of experimental design?
A: 1. Reduce bias in estimating and testing the effect of one variable on another.
2. Reduce the effects of sampling error, increasing precision and power.

Q: Which design features reduce bias?
A: Controls, random assignment to treatments, and blinding.

Q: Control group
A: A group treated identically to the experimental group in every respect except that it does not receive the treatment of interest.

Q: Why randomly assign treatments?
A: Random assignment averages out the effects of confounding variables across the treatment groups.

Q: Blinding
A: Concealing from participants and/or researchers which treatment each individual receives. Unblinded studies tend to report larger effects, indicating bias.

Q: Single-blind vs. double-blind
A: Single-blind: participants do not know their treatment group. Double-blind: neither participants nor the researchers administering treatments know.

Q: Which design features reduce the effects of sampling error?
A: - **Replication:** applying each treatment to multiple independent units
- **Balance:** nearly equal sample sizes in each treatment
- **Blocking:** grouping similar experimental units and applying every treatment within each group

Q: Unit of replication
A: The independent unit to which a treatment is applied. True replication depends on the number of independent units, not the number of measurements.

Q: Why does balance help?
A: For a fixed total sample size, equal group sizes minimise the standard error of the difference between groups, increasing precision and power.

Q: Why does blocking help?
A: Differences among blocks are accounted for, so variation caused by extraneous factors is removed from the comparison of treatments, increasing precision.

Q: Simpson's paradox
A: A trend that appears within each of several groups disappears or reverses when the groups are combined.

## 15 | Comparing means of 3+ groups
Q: Why not use many two-sample t-tests to compare several groups?
A: Each test has a chance of a Type I error, so the probability of at least one false positive rises with the number of tests.

Q: Probability of at least one Type I error among N independent tests
A: $1 - (1 - \alpha)^N$

Q: Two ways to handle multiple comparisons
A: Use a single method that controls the overall α (such as ANOVA), or run several tests and apply a correction (such as Bonferroni).

Q: What does ANOVA test?
A: Whether the means of two or more groups are all equal; equivalently, whether the variance among group means is greater than zero.

Q: Hypotheses for ANOVA
A: $H_0$: $\mu_1 = \mu_2 = \dots = \mu_k$.
$H_A$: at least one mean differs from the others.

Q: ANOVA test statistic
A: $F = \dfrac{MS_{\text{groups}}}{MS_{\text{error}}}$
Under $H_0$ both mean squares estimate $\sigma^2$, so F is about 1. Differences among means make $MS_{\text{groups}}$ larger.

Q: ANOVA mean squares and degrees of freedom
A: $MS_{\text{groups}} = \dfrac{SS_{\text{groups}}}{k-1}$ and $MS_{\text{error}} = \dfrac{SS_{\text{error}}}{N-k}$, where k is the number of groups and N the total sample size.

Q: $MS_{\text{error}}$ in ANOVA is analogous to what in a two-sample t-test?
A: The pooled sample variance.

Q: $R^2$ in ANOVA
A: $R^2 = \dfrac{SS_{\text{groups}}}{SS_{\text{total}}}$
The fraction of the total variation explained by differences among groups; a measure of effect size.

Q: Assumptions of ANOVA
A: Random samples, normal distributions within each group, and equal variances among groups. ANOVA is robust to moderate violations when samples are large.

Q: Non-parametric alternative to one-way ANOVA
A: The Kruskal–Wallis test, which uses ranks to test whether the distributions in different groups are the same.

Q: Which test identifies which groups differ after a significant ANOVA?
A: The Tukey–Kramer test, which compares every group mean with every other while controlling the family-wise error rate. It uses the q distribution.

Q: Bonferroni correction
A: Test each of k comparisons at $\alpha^* = \alpha / k$. It controls the family-wise error rate but is conservative.

Q: False discovery rate (FDR)
A: The expected proportion of false positives among the tests declared significant. FDR methods such as Benjamini–Hochberg are more powerful than Bonferroni but allow some false positives.

Q: How does ANOVA relate to linear regression?
A: ANOVA is a special case of linear regression with categorical predictors. Both partition the variation in Y into explained (between-group or model) and unexplained (within-group or residual) parts.

## 16 | Correlation
Q: Correlation coefficient
A: Measures the strength and direction of the linear relationship between two numerical variables. $\rho$ is the population parameter and $r$ its estimate.
P: ill-correlation

Q: Correlation coefficient formula
A: $r = \dfrac{\sum (X_i - \bar{X})(Y_i - \bar{Y})}{\sqrt{\sum (X_i - \bar{X})^2}\,\sqrt{\sum (Y_i - \bar{Y})^2}}$

Q: Covariance
A: $\text{Cov}(X, Y) = \dfrac{\sum (X_i - \bar{X})(Y_i - \bar{Y})}{n - 1}$
and $r = \dfrac{\text{Cov}(X, Y)}{s_X s_Y}$.

Q: Standard error of r
A: $SE_r = \sqrt{\dfrac{1 - r^2}{n - 2}}$

Q: Testing $H_0: \rho = 0$
A: $t = \dfrac{r}{SE_r}$, with $df = n - 2$.

Q: Assumptions of correlation
A: A random sample, a linear relationship, and bivariate normality: X is normal with equal variance at every Y, and Y is normal with equal variance at every X.

Q: $r^2$
A: The proportion of the variation in one variable that can be predicted from the other.

Q: Attenuation
A: Measurement error in X or Y makes r underestimate the true correlation $\rho$.

Q: How does the range of X affect a correlation?
A: Restricting the range weakens the correlation. Correlations between the same variables are only comparable across studies that sample similar ranges.

Q: Correlation vs. regression
A: Correlation measures the strength and direction of an association. Regression models the relationship in order to predict Y from X.

Q: Spearman's rank correlation
A: A non-parametric measure of the strength and direction of a monotonic relationship between two variables, calculated on ranks.

## 17 | Regression
Q: Berkson's paradox
A: An apparent association between two variables that is created by the way individuals were selected (selection bias) and does not exist in the full population.

Q: Linear regression
A: Predicts a numerical response Y from an explanatory variable X, assuming the relationship can be described by a straight line.

Q: Regression equation: parameters vs. estimates
A: Population: $Y = \alpha + \beta X$. Sample estimate: $Y = a + bX$, where a is the intercept and b is the slope.

Q: Goal of least-squares regression
A: To find the line that minimises the sum of squared residuals, $\sum (Y_i - \hat{Y}_i)^2$.

Q: Least-squares estimates of slope and intercept
A: $b = \dfrac{\sum (X_i - \bar{X})(Y_i - \bar{Y})}{\sum (X_i - \bar{X})^2}$ and $a = \bar{Y} - b\bar{X}$

Q: Residual mean square
A: $MS_{\text{residual}} = \dfrac{\sum (Y_i - \hat{Y}_i)^2}{n - 2}$

Q: Standard error of the slope
A: $SE_b = \sqrt{\dfrac{MS_{\text{residual}}}{\sum (X_i - \bar{X})^2}}$

Q: Testing $H_0: \beta = 0$
A: $t = \dfrac{b - \beta_0}{SE_b}$, with $df = n - 2$ and usually $\beta_0 = 0$.

Q: 95% confidence interval for the slope
A: $b - t_{0.05(2),\,df}\,SE_b < \beta < b + t_{0.05(2),\,df}\,SE_b$, with $df = n - 2$.

Q: Assumptions of linear regression (OLS)
A: A random sample, a linear relationship, and for every value of X, Y is normally distributed with equal variance.

Q: What should a residual plot look like if linear regression is appropriate?
A: A roughly symmetric, even cloud of points above and below zero across all X, with no curvature or funnel shape.
P: ill-residual-good

Q: Which residual-plot patterns mean linear regression is inappropriate?
A: Curvature, which indicates a non-linear relationship, and a funnel shape, which indicates unequal variance.
P: ill-residual-bad

Q: Ordinary vs. total least squares
A: OLS minimises errors in Y only and is used to predict Y from X. TLS minimises errors in both variables and tends to give steeper slopes, especially when the correlation is weak.

Q: $R^2$ in regression
A: $R^2 = \dfrac{SS_{\text{regression}}}{SS_{\text{total}}}$
The proportion of variation in Y explained by the regression. With one explanatory variable, $R^2 = r^2$.

Q: $R^2$ in multiple regression
A: Measures how well a model with several explanatory variables explains the variation in Y. It is not the sum of the separate $r^2$ values for each variable.

Q: Confidence bands vs. prediction intervals
A: Confidence bands show the uncertainty in the mean Y at each X. Prediction intervals show the range for a single new observation and are wider.

Q: Options for non-linear relationships
A: Transform the variables, use logistic regression for a binary response, or use local smoothing.

Q: Logistic regression
A: Models how a binary response depends on a numerical explanatory variable, e.g. how toxin dose affects the probability of survival. Linear regression would predict impossible probabilities below 0 or above 1.

Q: Local smoothing
A: Fits a regression locally over short stretches of the X axis to describe a curved relationship without assuming a particular form.

Q: Effect sizes for associations and explained variance
A: - Pearson's r: strength of a linear relationship
- Spearman's $\rho$: strength of a monotonic relationship
- Odds ratio: relative odds of an outcome between two groups
- $R^2$: proportion of variance explained in regression or ANOVA

Q: Residual
A: The difference between an observed value and the value predicted by the regression line: $Y_i - \hat{Y}_i$.

Q: Which point does the least-squares regression line always pass through?
A: The point $(\bar{X}, \bar{Y})$.

Q: How is the regression slope interpreted?
A: The predicted change in Y for each one-unit increase in X.

Q: Extrapolation
A: Predicting Y for X values outside the range of the data. It is unreliable because the relationship may not stay linear, or even exist, beyond the observed range.

Q: Regression toward the mean
A: Individuals with extreme values on a first measurement tend to have values closer to the mean on a second measurement, simply because of chance variation. It can create an apparent "improvement" in groups selected for extreme scores.

Q: How can regression toward the mean mislead a study?
A: If individuals are chosen because they scored worst on a first test, their scores will tend to improve on retesting even with no treatment. A randomly assigned control group is needed to separate a real effect from regression toward the mean.

Q: Outliers and influential points in regression
A: A single unusual point, especially one at an extreme value of X, can strongly change the estimated slope. Check residual plots and see whether the conclusion changes without the point; do not delete data without a valid reason.
P: ill-influential

Q: Does a significant regression show that X causes Y?
A: Not on its own. In an observational study, a confounding variable may drive both. Only an experiment with random assignment of X supports a causal conclusion.

## 18 | Multiple explanatory variables
Q: General linear model
A: A model in which the response variable is described as a linear combination of explanatory variables plus random error. ANOVA, regression and ANCOVA are all general linear models.

Q: Model statement
A: A shorthand describing a linear model, e.g. Y = CONSTANT + TREATMENT. Each term after CONSTANT is an explanatory variable whose effect is estimated and tested.

Q: How is each term in a general linear model tested?
A: With an F-test comparing the variation explained by that term with the residual variation: $F = \dfrac{MS_{\text{term}}}{MS_{\text{residual}}}$.

Q: Why include extra explanatory variables such as blocks or covariates?
A: Accounting for known sources of variation reduces the unexplained (residual) variation, which increases precision and power to detect the effect of interest.

Q: Analysing a randomised block design
A: Y = CONSTANT + BLOCK + TREATMENT
Block is included to remove variation among blocks. With one unit per treatment in each block, no interaction term is fitted.

Q: Fixed vs. random factors
A: A fixed factor has levels chosen by the researcher that are of direct interest (e.g. specific treatments). A random factor has levels sampled from a larger population of possible levels (e.g. blocks, sites, individuals).

Q: Factorial design
A: An experiment that investigates every combination of the levels of two or more explanatory variables (factors).

Q: Two-factor ANOVA model
A: Y = CONSTANT + A + B + A*B
It tests three null hypotheses: no effect of factor A, no effect of factor B, and no interaction between A and B.

Q: Interaction
A: Two explanatory variables interact when the effect of one on the response depends on the level of the other.
P: ill-interaction

Q: How do you recognise an interaction on an interaction plot?
A: Plot the mean response for each combination of factor levels, joining the means for each level of one factor. Roughly parallel lines suggest no interaction; non-parallel or crossing lines suggest an interaction.
P: ill-interaction

Q: How should main effects be interpreted when the interaction is significant?
A: With caution. The effect of each factor depends on the level of the other, so a single "main effect" may be misleading; describe the effect of each factor at each level of the other.

Q: Why can a factorial design be more efficient than separate one-factor experiments?
A: It tests the effects of several factors at once, using every observation for each factor, and it is the only way to detect interactions between them.

Q: Analysis of covariance (ANCOVA)
A: Compares the means of a numerical response among groups while adjusting for a numerical explanatory variable (a covariate) that also affects the response.

Q: ANCOVA model and procedure
A: 1. Fit Y = CONSTANT + COVARIATE + TREATMENT + COVARIATE*TREATMENT and test the interaction.
2. If the interaction is not significant, the slopes are parallel: drop it and fit Y = CONSTANT + COVARIATE + TREATMENT to test the treatment effect.

Q: What does a significant covariate × treatment interaction mean in ANCOVA?
A: The slopes differ among groups, so the treatment effect depends on the value of the covariate. A single adjusted treatment effect cannot be reported.
P: ill-ancova

Q: Assumptions of general linear models
A: Random sampling; residuals normally distributed with equal variance at all combinations of the explanatory variables; and, for numerical explanatory variables, a linear relationship with the response.

Q: Multiple regression
A: A general linear model with two or more numerical explanatory variables, e.g. Y = CONSTANT + X₁ + X₂. Each slope estimates the effect of one variable while holding the others constant.

## 19 | Computer-intensive methods
Q: Bootstrapping vs. permutation tests
A: Permutation tests resample without replacement, shuffling values across groups, and are used for hypothesis testing. Bootstrapping resamples with replacement within groups and is mainly used for estimation and confidence intervals.

Q: How is a bootstrap estimate obtained?
A: For each group, randomly draw the same number of observations with replacement from that group's data, compute the estimate (a bootstrap replicate), and repeat many times. The spread of the replicates gives the standard error and confidence interval.

Q: Simulation
A: Using a computer to imitate random sampling from a population, often to build a null distribution when no formula is available.

## choosing | Choosing a statistical test
Q[4]: One numerical variable; estimate the population mean with its uncertainty.
A: A confidence interval for the mean using the t-distribution.

Q[6]: What questions guide the choice of a statistical test?
A: 1. How many variables are involved?
2. Are they categorical or numerical?
3. Are the observations paired or independent?
4. Is the goal to estimate, to test a difference or association, or to predict?
5. Are the test's assumptions met?

Q[7]: One categorical variable with two categories; compare the proportion with a null value.
A: Binomial test (by hand when n is small; n ≤ 9 in this course). For larger n, a χ² goodness-of-fit test.

Q[8]: One categorical variable with three or more categories; compare the frequencies with expected proportions.
A: χ² goodness-of-fit test.

Q[8]: Counts of events per unit of time or space; are the events random?
A: χ² goodness-of-fit test against a Poisson distribution.

Q[9]: Two categorical variables; are they associated?
A: χ² contingency test, or Fisher's exact test when expected frequencies are too small (especially in 2 × 2 tables).

Q[11]: One numerical variable; does its mean differ from a null value?
A: One-sample t-test (or a sign test if the data are far from normal).

Q[12]: Numerical measurements taken twice on the same units (before/after, left/right).
A: Paired t-test on the differences, or a non-parametric test such as the sign test or Wilcoxon signed-rank test if the differences are far from normal.

Q[12]: A numerical variable compared between two independent groups.
A: Two-sample t-test; Welch's t-test if the variances are very unequal; Mann–Whitney U test if the data are far from normal.

Q[12]: Do two or more groups differ in variance?
A: Levene's test.

Q[13]: Is a numerical variable normally distributed?
A: Inspect a histogram and a normal quantile plot; a Shapiro–Wilk test can be used but should not be relied on alone.

Q[15]: A numerical variable compared among three or more independent groups.
A: One-way ANOVA, followed by Tukey–Kramer comparisons if significant; Kruskal–Wallis test if the assumptions fail.

Q[16]: Two numerical variables; how strongly are they associated?
A: Pearson correlation, or Spearman's rank correlation if the relationship is monotonic but not linear, or the data are not bivariate normal.

Q[17]: Two numerical variables; predict Y from X or estimate the rate of change.
A: Linear regression.

Q[17]: A binary response predicted by a numerical explanatory variable.
A: Logistic regression.

Q[18]: A numerical response and two categorical factors (e.g. temperature and diet).
A: Two-factor (multifactor) ANOVA, including the interaction term.

Q[18]: A numerical response compared among groups while controlling for a numerical covariate.
A: ANCOVA.

Q[18]: A numerical response compared among treatments in a randomised block design.
A: ANOVA with block included as an explanatory variable: Y = CONSTANT + BLOCK + TREATMENT.

## r | R code
Q[1]: Natural logarithm of x
C: log(x)

Q[1]: Square root of x
C: sqrt(x)

Q[1]: Assign the value 4 to x
C: x <- 4

Q[1]: Create a vector x containing 10, 20, 30, 40, 50
C: x <- c(10, 20, 30, 40, 50)

Q[1]: Convert the vector temperatureF to Celsius
C: temperatureC <- (temperatureF - 32) * 5/9

Q[1]: Second element of temperatureC
C: temperatureC[2]

Q[1]: Mean, sum and number of elements of temperatureC
C: mean(temperatureC)
sum(temperatureC)
length(temperatureC)

Q[1]: Read titanic.csv from the DataForLabs folder into titanicData
C: titanicData <- read.csv("DataForLabs/titanic.csv", stringsAsFactors = TRUE)

Q[1]: What does stringsAsFactors = TRUE do?
A: It tells R to read columns containing text as factors, i.e. categorical variables whose values can repeat.

Q[1]: Check that titanicData loaded correctly
C: summary(titanicData)

Q[1]: Select the variable age from titanicData
C: titanicData$age

Q[1]: Load the ggplot2 package
C: library(ggplot2)

Q[1]: Keep only the female passengers in titanicData
C: filter(titanicData, sex == "female")

Q[2]: Histogram of age in titanicData
C: ggplot(titanicData, aes(x = age)) + geom_histogram()
P: gg-histogram

Q[2]: Bar graph of sex in titanicData
C: ggplot(titanicData, aes(x = sex)) + geom_bar(stat = "count")
P: gg-bar

Q[2]: Box plot of age by sex in titanicData
C: ggplot(titanicData, aes(x = sex, y = age)) + geom_boxplot()
P: gg-boxplot

Q[2]: Scatter plot of sonAttractiveness against fatherOrnamentation in guppyFatherSonData
C: ggplot(guppyFatherSonData, aes(x = fatherOrnamentation, y = sonAttractiveness)) + geom_point()
P: gg-scatter

Q[2]: Clean up the guppy scatter plot: axis labels "Father's ornamentation" and "Son's attractiveness", and a minimal theme
C: ggplot(guppyFatherSonData, aes(x = fatherOrnamentation, y = sonAttractiveness)) +
  geom_point() +
  xlab("Father's ornamentation") + ylab("Son's attractiveness") + theme_minimal()
P: gg-scatter-minimal

Q[2]: Remove the grey background from a ggplot
C: + theme_minimal()

Q[3]: Mean and median of age in titanicData, ignoring missing values
C: mean(titanicData$age, na.rm = TRUE)
median(titanicData$age, na.rm = TRUE)

Q[3]: Summary (min, quartiles, median, mean, max) of age in titanicData
C: summary(titanicData$age)

Q[3]: Variance and standard deviation of height in studentData, ignoring missing values
C: var(studentData$height, na.rm = TRUE)
sd(studentData$height, na.rm = TRUE)

Q[3]: Coefficient of variation (%) of salary in employeeData
C: 100 * sd(employeeData$salary, na.rm = TRUE) / mean(employeeData$salary, na.rm = TRUE)

Q[3]: Interquartile range of age in surveyResults
C: IQR(surveyResults$age, na.rm = TRUE)

Q[4]: 95% confidence interval for the mean age in titanicData
C: t.test(titanicData$age)$conf.int

Q[4]: 99% confidence interval for the mean age in titanicData
C: t.test(titanicData$age, conf.level = 0.99)$conf.int

Q[7]: Binomial test: 14 successes in 18 trials, null proportion 0.5
C: binom.test(x = 14, n = 18, p = 0.5)

Q[7]: Agresti–Coull confidence interval for 30 successes in 87 trials
C: binom.confint(x = 30, n = 87, method = "ac")

Q[8]: Frequency table of color in MMlist
C: MMtable <- table(MMlist$color)

Q[8]: Expected counts for proportions 0.30, 0.25, 0.20, 0.25 given MMtable
C: expected_proportions <- c(0.30, 0.25, 0.20, 0.25)
sum(MMtable) * expected_proportions

Q[8]: χ² goodness-of-fit test of MMtable against expected_proportions
C: chisq.test(MMtable, p = expected_proportions)

Q[8]: Poisson probability of exactly 3 events when the mean is 4.21
C: dpois(x = 3, lambda = 4.21)

Q[8]: Poisson probabilities for 0 to 20 events with mean 4.21
C: expected_probability <- dpois(x = 0:20, lambda = 4.21)

Q[8]: Upper-tail P-value for χ² = 23.939 with df = 6
C: pchisq(q = 23.939, df = 6, lower.tail = FALSE)

Q[8]: χ² statistic for observed_combined against expected_combined
C: chisq.test(observed_combined, p = expected_combined, rescale.p = TRUE)$statistic

Q[9]: Contingency table of sex and survive in titanicData, saved as sex_survive_table
C: sex_survive_table <- table(titanicData$sex, titanicData$survive)

Q[9]: Mosaic plot of sex_survive_table
C: mosaicplot(sex_survive_table)
P: mosaic

Q[9]: Estimate the odds ratio from sex_survive_table
C: fisher.test(sex_survive_table)$estimate

Q[9]: 95% confidence interval for the odds ratio from sex_survive_table
C: fisher.test(sex_survive_table)$conf.int

Q[9]: Expected counts for a χ² contingency test of sex_survive_table
C: chisq.test(sex_survive_table)$expected

Q[9]: χ² contingency test of sex_survive_table (without the continuity correction)
C: chisq.test(sex_survive_table, correct = FALSE)

Q[9]: Fisher's exact test on sex_survive_table
C: fisher.test(sex_survive_table)

Q[10]: Quick histogram of age in titanicData (base R)
C: hist(titanicData$age)
P: base-hist

Q[10]: 20 random numbers from a normal distribution with mean 13 and standard deviation 4
C: rnorm(n = 20, mean = 13, sd = 4)

Q[13]: Normal quantile (QQ) plot of age in titanicData
C: qqnorm(titanicData$age)
P: qqnorm

Q[12]: Two-sample t-test of age between survive groups in titanicData, assuming equal variances
C: t.test(age ~ survive, data = titanicData, var.equal = TRUE)

Q[12]: Welch's t-test of age between survive groups in titanicData
C: t.test(age ~ survive, data = titanicData, var.equal = FALSE)

Q[12]: Paired t-test of blackbird$logAfterImplant against blackbird$logBeforeImplant
C: t.test(blackbird$logAfterImplant, blackbird$logBeforeImplant, paired = TRUE)

Q[12]: Levene's test for equal variance in age between survive groups in titanicData (using the mean)
C: leveneTest(data = titanicData, age ~ survive, center = mean)

Q[15]: Mean age for each passenger_class in titanicData, using group_by() and summarise()
C: titanic_by_passenger_class <- group_by(titanicData, passenger_class)
summarise(titanic_by_passenger_class, group_mean = mean(age, na.rm = TRUE))

Q[15]: Fit an ANOVA model of age by passenger_class in titanicData, saved as titanicANOVA
C: titanicANOVA <- lm(age ~ passenger_class, data = titanicData)

Q[15]: ANOVA table for titanicANOVA
C: anova(titanicANOVA)

Q[15]: Tukey–Kramer test on titanicANOVA
C: TukeyHSD(aov(titanicANOVA))

Q[15]: Kruskal–Wallis test of age by passenger_class in titanicData
C: kruskal.test(age ~ passenger_class, data = titanicData)

Q[16]: Correlation coefficient between fatherOrnamentation and sonAttractiveness in guppyData
C: cor(guppyData$fatherOrnamentation, guppyData$sonAttractiveness)

Q[16]: Test the correlation between fatherOrnamentation and sonAttractiveness in guppyData
C: cor.test(guppyData$fatherOrnamentation, guppyData$sonAttractiveness)

Q[16]: Spearman's rank correlation between fatherOrnamentation and sonAttractiveness in guppyData
C: cor.test(guppyData$fatherOrnamentation, guppyData$sonAttractiveness, method = "spearman")

Q[17]: Linear regression of sonAttractiveness on fatherOrnamentation in guppyData, saved as guppyRegression
C: guppyRegression <- lm(sonAttractiveness ~ fatherOrnamentation, data = guppyData)

Q[17]: Slope, intercept, R² and tests for guppyRegression
C: summary(guppyRegression)

Q[17]: Residual plot for guppyRegression against fatherOrnamentation
C: plot(residuals(guppyRegression) ~ fatherOrnamentation, data = guppyData)
P: residual
`;

// Stable id from the question text, so saved progress survives reordering.
function cardId(kind: CardKind, front: string): string {
  let h = 2166136261;
  for (const ch of kind + "|" + front) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return "c" + (h >>> 0).toString(36);
}

function parse(src: string): { chapters: FlashcardChapter[]; cards: Flashcard[] } {
  const chapters: FlashcardChapter[] = [];
  const cards: Flashcard[] = [];
  let kind: CardKind = "concept";
  let sectionChapter = 0;
  let current: Flashcard | null = null;
  let inBack = false;
  const finish = () => {
    if (current) { current.back = current.back.trim(); cards.push(current); }
    current = null; inBack = false;
  };
  for (const raw of src.split("\n")) {
    const line = raw.replace(/\s+$/, "");
    if (line.startsWith("## ")) {
      finish();
      const [id, title] = line.slice(3).split("|").map(t => t.trim());
      if (/^\d+$/.test(id)) {
        kind = "concept"; sectionChapter = Number(id);
        chapters.push({ chapter: sectionChapter, title });
      } else {
        kind = id as CardKind; sectionChapter = 0;
      }
    } else if (/^Q(\[\d+\])?: /.test(line)) {
      finish();
      const tag = line.match(/^Q\[(\d+)\]/);
      const front = line.replace(/^Q(\[\d+\])?: /, "");
      const chapter = tag ? Number(tag[1]) : sectionChapter;
      current = { id: cardId(kind, front), chapter, kind, front, back: "" };
    } else if (current && line.startsWith("P: ")) {
      current.plot = line.slice(3).trim() as PlotKind;
    } else if (current && (line.startsWith("A: ") || line.startsWith("C: "))) {
      current.back = line.slice(3);
      if (line.startsWith("C: ")) current.code = true;
      inBack = true;
    } else if (current && inBack) {
      if (line === "") finish();
      else current.back += "\n" + line;
    }
  }
  finish();
  // Chapter order; the deck's own order within a chapter.
  const order = new Map(cards.map((c, i) => [c.id, i]));
  cards.sort((a, b) => a.chapter - b.chapter || order.get(a.id)! - order.get(b.id)!);
  return { chapters, cards };
}

const parsed = parse(DECK);
export const FLASHCARD_CHAPTERS = parsed.chapters;
export const FLASHCARDS = parsed.cards;

export const KIND_LABELS: Record<CardKind, string> = {
  concept: "Concepts",
  choosing: "Choosing a test",
  r: "R code",
};
