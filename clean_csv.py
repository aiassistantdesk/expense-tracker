#!/usr/bin/env python3
import csv
import re
from datetime import datetime

# Read the original CSV
input_file = '/Users/omkothawade/Downloads/2025 Expenses DB 16d85318d762807d9468c6234dcdbb45_all.csv'
output_file = '/Users/omkothawade/claude/expense-tracker/cleaned_expenses.csv'

cleaned_rows = []

with open(input_file, 'r', encoding='utf-8-sig') as f:  # utf-8-sig removes BOM
    reader = csv.DictReader(f)

    for row in reader:
        # Clean amount - remove ₹ and commas
        amount = row['Amount'].replace('₹', '').replace(',', '').strip()

        # Clean status - remove arrows and normalize
        status = row['Status'].replace('↑', '').replace('↓', '').replace('⇅', '').strip()
        if 'Credit' in status or 'credit' in status:
            status = 'Credited'
        else:
            status = 'Debited'

        # Keep date in DD/MM/YYYY format (original format)
        date = row['Date'].strip()

        cleaned_row = {
            'Description': row['Description'].strip(),
            'Amount': amount,
            'Bank Account': row['Bank Account'].strip(),
            'Category': row['Category'].strip() if row['Category'].strip() else 'Miscellaneous',
            'Date': date,
            'Mode': row['Mode'].strip() if row['Mode'].strip() else 'UPI',
            'Status': status,
            'Tags': row['Tags'].strip()
        }

        cleaned_rows.append(cleaned_row)

# Write cleaned CSV
with open(output_file, 'w', newline='', encoding='utf-8') as f:
    fieldnames = ['Description', 'Amount', 'Bank Account', 'Category', 'Date', 'Mode', 'Status', 'Tags']
    writer = csv.DictWriter(f, fieldnames=fieldnames)

    writer.writeheader()
    writer.writerows(cleaned_rows)

print(f"✅ Cleaned {len(cleaned_rows)} transactions")
print(f"📁 Saved to: {output_file}")
