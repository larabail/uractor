# Writing to an excel
# sheet using Python
import xlwt
import json
from xlwt import Workbook

# Workbook is created
wb = Workbook()

# add_sheet is used to create sheet.
sheet1 = wb.add_sheet('Sheet 1')
file_names = []
s = 0
for i in range(94):
	if i == 0:
		i = 1
	j = str(i)
	if (j == '11' or j == '12' or j == '13'):
		fname = j + "th_academy_awards.json"
	elif (j[len(j) - 1] == '1'):
		fname = j + "st_academy_awards.json"
	elif (j[len(j) - 1] == '2'):
		fname = j + "nd_academy_awards.json"
	elif (j[len(j) - 1] == '3'):
		fname = j + "rd_academy_awards.json"
	else:
		s+=1
		fname = j + "th_academy_awards.json"

	file_names.append(fname)

for file in file_names:
    with open(file, 'r') as openfile: 
        # Reading from json file
        json_object = json.load(openfile)
        for award in json_object:
            award_name = award['name']
            award_candindates = award['candidates']
            print(award_name, award_candindates)

'''sheet1.write(1, 0, 'ISBT DEHRADUN')
sheet1.write(2, 0, 'SHASTRADHARA')
sheet1.write(3, 0, 'CLEMEN TOWN')
sheet1.write(4, 0, 'RAJPUR ROAD')
sheet1.write(5, 0, 'CLOCK TOWER')
sheet1.write(0, 1, 'ISBT DEHRADUN')
sheet1.write(0, 2, 'SHASTRADHARA')
sheet1.write(0, 3, 'CLEMEN TOWN')
sheet1.write(0, 4, 'RAJPUR ROAD')
sheet1.write(0, 5, 'CLOCK TOWER')'''

wb.save('oscars_excel.xls')

