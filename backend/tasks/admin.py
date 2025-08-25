from django.contrib import admin
from django.http import HttpResponse
from .models import TaskActivityLog, Task
import csv
from io import BytesIO
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from django.utils.text import Truncator
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'status', 'priority', 'is_archived', 'due_date', 'created_at')
    list_filter = ('status', 'priority', 'is_archived', 'created_at', 'due_date')
    search_fields = ('title', 'description', 'user__username')
    date_hierarchy = 'created_at'
    ordering = ('-created_at',)

    actions = ['export_as_csv', 'export_as_pdf']

    def export_as_csv(self, request, queryset):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename=tasks.csv'
        writer = csv.writer(response)
        writer.writerow(['ID', 'Title', 'User', 'Status', 'Priority', 'Is Archived', 'Due Date', 'Created At'])

        for task in queryset:
            writer.writerow([
                str(task.id),
                task.title,
                str(task.user),
                task.status,
                task.priority,
                task.is_archived,
                task.due_date.strftime('%Y-%m-%d %H:%M:%S') if task.due_date else '',
                task.created_at.strftime('%Y-%m-%d %H:%M:%S')
            ])

        return response
    export_as_csv.short_description = "Export selected tasks as CSV"

    def export_as_pdf(self, request, queryset):
        buffer = BytesIO()
        p = canvas.Canvas(buffer, pagesize=letter)
        width, height = letter
        y = height - 40

        p.setFont("Helvetica-Bold", 14)
        p.drawString(200, y, "Task Export")
        y -= 30

        p.setFont("Helvetica", 10)
        for task in queryset:
            if y <= 50:
                p.showPage()
                y = height - 40
                p.setFont("Helvetica", 10)

            p.drawString(30, y, f"ID: {task.id}")
            y -= 15
            p.drawString(30, y, f"Title: {task.title}")
            y -= 15
            p.drawString(30, y, f"User: {task.user}")
            y -= 15
            p.drawString(30, y, f"Status: {task.status} | Priority: {task.priority} | Archived: {task.is_archived}")
            y -= 15
            p.drawString(30, y, f"Due Date: {task.due_date.strftime('%Y-%m-%d %H:%M:%S') if task.due_date else 'N/A'}")
            y -= 15
            p.drawString(30, y, f"Created At: {task.created_at.strftime('%Y-%m-%d %H:%M:%S')}")
            y -= 25

        p.save()
        pdf = buffer.getvalue()
        buffer.close()
        response = HttpResponse(pdf, content_type='application/pdf')
        response['Content-Disposition'] = 'attachment; filename=tasks.pdf'
        return response
    export_as_pdf.short_description = "Export selected tasks as PDF"

@admin.register(TaskActivityLog)
class TaskActivityLogAdmin(admin.ModelAdmin):
    list_display = (
        'task', 'action', 'performed_by',
        'timestamp', 'ip_address', 'user_agent_short'
    )
    list_filter = ('action', 'timestamp', 'performed_by')
    search_fields = ('task__title', 'performed_by__email', 'ip_address', 'user_agent', 'description')
    readonly_fields = ('task', 'action', 'performed_by', 'timestamp', 'ip_address', 'user_agent', 'description')
    actions = ['export_as_csv', 'export_as_pdf']

    def user_agent_short(self, obj):
        return Truncator(obj.user_agent).chars(50)
    user_agent_short.short_description = "User Agent"

    def export_as_csv(self, request, queryset):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="task_activity_logs.csv"'
        writer = csv.writer(response)
        writer.writerow([
            'Task', 'Action', 'Performed By', 'Timestamp',
            'IP Address', 'User Agent', 'Description'
        ])
        for log in queryset:
            writer.writerow([
                log.task.title,
                log.get_action_display(),
                log.performed_by.email if log.performed_by else 'N/A',
                log.timestamp.strftime('%Y-%m-%d %H:%M:%S'),
                log.ip_address,
                Truncator(log.user_agent).chars(100),
                Truncator(log.description).chars(200)
            ])
        return response
    export_as_csv.short_description = "Export Selected Logs as CSV"

    def export_as_pdf(self, request, queryset):
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4)
        styles = getSampleStyleSheet()
        elements = []

        # Title
        title = Paragraph("<b>JET CONSULTS - Task Activity Logs</b>", styles['Title'])
        elements.append(title)
        elements.append(Spacer(1, 12))

        # Table headers
        data = [[
            "Task", "Action", "Performed By", "Timestamp",
            "IP Address", "User Agent", "Description"
        ]]

        for log in queryset:
            data.append([
                Truncator(log.task.title).chars(20),
                log.get_action_display(),
                log.performed_by.email if log.performed_by else 'N/A',
                log.timestamp.strftime('%Y-%m-%d %H:%M:%S'),
                log.ip_address,
                Truncator(log.user_agent).chars(40),
                Truncator(log.description).chars(50)
            ])

        table = Table(data, repeatRows=1)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 6),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.black),
        ]))

        elements.append(table)
        doc.build(elements)

        pdf = buffer.getvalue()
        buffer.close()
        response = HttpResponse(pdf, content_type='application/pdf')
        response['Content-Disposition'] = 'attachment; filename="task_activity_logs.pdf"'
        return response

    export_as_pdf.short_description = "Export Selected Logs as PDF"


