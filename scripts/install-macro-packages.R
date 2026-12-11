# Freeze direct and transitive CRAN dependencies together at the last known-good date.
options(repos = c(CRAN = "https://packagemanager.posit.co/cran/__linux__/resolute/2026-12-10"))
packages = c("curl", "quantmod", "zoo", "vars", "tseries", "jsonlite")
install.packages(packages)
# install.packages can return success after a failed source build.
for (pkg in packages) {
  loadNamespace(pkg)
  message(pkg, " ", packageVersion(pkg))
}
