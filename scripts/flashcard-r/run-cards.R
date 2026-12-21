# Runs the code on every R flashcard and records what R prints, so the back of
# each card can show real output (and real plots) instead of a description.
#
# Usage, from the repository root:
#   npx tsx scripts/flashcard-r/dump-cards.ts > /tmp/cards.json
#   Rscript scripts/flashcard-r/run-cards.R /tmp/cards.json /path/to/ABDLabs
#
# ABDLabs is the course lab folder that contains DataForLabs/ (titanic.csv,
# the guppy and blackbird data, MandMlist.csv, studentSampleData.csv).
# Writes app/lib/flashcardROutput.json and public/flashcards/r/<card id>.png.

suppressPackageStartupMessages({
  library(evaluate); library(jsonlite)
  library(ggplot2); library(dplyr); library(binom); library(car)
})

args <- commandArgs(trailingOnly = TRUE)
cards <- fromJSON(args[1], simplifyVector = FALSE)
labs <- normalizePath(args[2])
repo <- getwd()
img_dir <- file.path(repo, "public/flashcards/r")
dir.create(img_dir, recursive = TRUE, showWarnings = FALSE)
unlink(list.files(img_dir, full.names = TRUE))
options(width = 72)

# ── Objects the cards refer to ────────────────────────────────────────────────
# Course data where it exists; small, clearly labelled examples otherwise.

data_dir <- file.path(labs, "DataForLabs")
rd <- function(f) read.csv(file.path(data_dir, f), stringsAsFactors = TRUE)

base <- new.env()
with(base, {
  titanicData <- rd("titanic.csv")
  guppyData <- guppyFatherSonData <- rd("chap02e3bGuppyFatherSonAttractiveness.csv")
  blackbird <- rd("chap12e2BlackbirdTestosterone.csv")
  MMlist <- rd("MandMlist.csv")
  MMtable <- table(MMlist$color)
  expected_proportions <- c(0.24, 0.13, 0.16, 0.20, 0.13, 0.14)
  studentData <- rd("studentSampleData.csv")
  studentData$height <- studentData$Height
  sex_survive_table <- table(titanicData$sex, titanicData$survive)
  titanic_by_passenger_class <- group_by(titanicData, passenger_class)
  titanicANOVA <- lm(age ~ passenger_class, data = titanicData)
  guppyRegression <- lm(sonAttractiveness ~ fatherOrnamentation, data = guppyData)
  # Examples (no course data for these):
  x <- c(10, 20, 30, 40, 50)
  temperatureF <- c(78, 85, 64, 54, 102, 98.6)
  temperatureC <- (temperatureF - 32) * 5/9
  employeeData <- data.frame(salary = c(52000, 61000, 48500, 75000, 58000, 66500))
  surveyResults <- data.frame(age = c(19, 21, 20, 23, 22, 19, 25, 20, NA, 31))
  observed_combined <- c(12, 25, 18, 10)
  expected_combined <- c(10.5, 24.2, 19.8, 10.5)
})

# What each example assumes, shown above the output on the card.
notes <- list(
  "log(x)" = "x <- c(10, 20, 30, 40, 50)",
  "sqrt(x)" = "x <- c(10, 20, 30, 40, 50)",
  "temperatureF" = "temperatureF <- c(78, 85, 64, 54, 102, 98.6)",
  "temperatureC" = "temperatureC is temperatureF converted to Celsius",
  "employeeData" = "employeeData$salary <- c(52000, 61000, 48500, 75000, 58000, 66500)",
  "surveyResults" = "surveyResults$age <- c(19, 21, 20, 23, 22, 19, 25, 20, NA, 31)",
  "observed_combined" = "observed_combined <- c(12, 25, 18, 10); expected_combined <- c(10.5, 24.2, 19.8, 10.5)",
  "rnorm" = "Random numbers: yours will differ (run here after set.seed(1))"
)
note_for <- function(code) {
  hits <- names(notes)[vapply(names(notes), function(k) grepl(k, code, fixed = TRUE), logical(1))]
  if (length(hits)) notes[[hits[1]]] else NULL
}

# Cards that are fragments rather than runnable code.
skip <- c("+ theme_minimal()")

# ── Run ───────────────────────────────────────────────────────────────────────

MAX_LINES <- 24
trim <- function(lines) {
  if (length(lines) <= MAX_LINES) return(lines)
  c(lines[1:18], sprintf("... (%d more lines)", length(lines) - 18))
}

console <- function(item) {
  if (is.character(item)) return(sub("\n$", "", item))
  if (inherits(item, "warning")) {
    return(paste0("Warning message:\n", conditionMessage(item)))
  }
  if (inherits(item, "message")) return(sub("\n$", "", conditionMessage(item)))
  if (inherits(item, "error")) return(paste0("Error: ", conditionMessage(item)))
  NULL
}

out <- list()
old <- setwd(labs)
for (card in cards) {
  if (card$code %in% skip) next
  env <- new.env(parent = globalenv())
  for (n in ls(base)) assign(n, get(n, base), envir = env)
  if (grepl("rnorm", card$code)) set.seed(1)
  # Data frames print one row per line in a wide console; narrow wrapping would split columns.
  options(width = if (grepl("^filter\\(", card$code)) 250 else 72)

  res <- evaluate(card$code, envir = env, new_device = TRUE, stop_on_error = 1L)
  text <- unlist(lapply(res, console))
  text <- if (length(text)) trim(unlist(strsplit(paste(text, collapse = "\n"), "\n"))) else character(0)

  plots <- Filter(function(r) inherits(r, "recordedplot"), res)
  image <- NULL
  if (length(plots)) {
    image <- paste0(card$id, ".png")
    png(file.path(img_dir, image), width = 640, height = 440, res = 110)
    replayPlot(plots[[length(plots)]])
    dev.off()
  }
  out[[card$front]] <- Filter(Negate(is.null), list(
    text = if (length(text)) paste(text, collapse = "\n") else NULL,
    image = image,
    note = note_for(card$code)
  ))
  cat(sprintf("%-60s %3d lines%s\n", substr(card$front, 1, 60), length(text), if (is.null(image)) "" else "  + plot"))
}
setwd(old)

writeLines(toJSON(out, auto_unbox = TRUE, pretty = TRUE), file.path(repo, "app/lib/flashcardROutput.json"))
