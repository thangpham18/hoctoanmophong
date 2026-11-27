#!/bin/bash
# Apply global color palette swaps
find src -type f \( -name "*.tsx" -o -name "*.ts" -o -name "*.css" \) -print0 | xargs -0 sed -i \
  -e 's/#FDFCF0/#FFF8DC/g' \
  -e 's/#3D405B/#4A2B0F/g' \
  -e 's/#4A4E69/#6B3E11/g' \
  -e 's/#81B29A/#D97706/g' \
  -e 's/#5A7D6C/#92400E/g' \
  -e 's/#E9EDC6/#FDE68A/g' \
  -e 's/#D4D9A9/#F59E0B/g' \
  -e 's/#E07A5F/#DC2626/g' \
  -e 's/#C9684F/#991B1B/g' \
  -e 's/#F2CC8F/#FBBF24/g' \
  -e 's/#FDF6E2/#FEF3C7/g' \
  -e 's/#E0DBC5/#D4AF37/g' \
  -e 's/#3A6B56/#78350F/g' \
  -e 's/#6CA58C/#B45309/g' \
  -e 's/#C45E43/#B91C1C/g' \
  -e 's/#5A5E7D/#502B08/g' \
  -e 's/bg-white/bg-\[#FFF8DC\]/g'

# Specifically update App.tsx for the dark cave background
sed -i 's/min-h-screen bg-\[#FFF8DC\]/min-h-screen bg-\[#0A1128\]/g' src/App.tsx

