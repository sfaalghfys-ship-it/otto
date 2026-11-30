
import React from "react";
import { PageFrame, Metrics, Panel, Status, SearchBox, DataTable } from "./reference-ui";

export default function FinancePage() {
  return <PageFrame eyebrow="OTTO FINANCE" title="المالية" subtitle="تابع الإيرادات والمصروفات ومستحقات العملاء وتكاليف المشاريع." action="＋ إضافة سجل مالي">
    <Metrics items={[
      { label: "إجمالي الإيرادات", value: "68,500 ر.س", note: "هذا الشهر" },
      { label: "المصروفات", value: "21,300 ر.س", note: "هذا الشهر" },
      { label: "صافي التشغيل", value: "47,200 ر.س", note: "قبل الالتزامات" },
      { label: "مبالغ مستحقة", value: "12,800 ر.س", note: "على 4 عملاء" }
    ]} />
    <Panel title="السجل المالي" hint="بيانات مالية افتراضية للعرض فقط">
      <div className="otto-demo-toolbar"><SearchBox placeholder="ابحث برقم الفاتورة أو العميل..." /><Status tone="purple">كل السجلات</Status></div>
      <DataTable headers={["البيان", "العميل / المشروع", "التاريخ", "المبلغ", "الحالة"]} rows={[
        [<b key="nama-title">دفعة حملة إطلاق نماء</b>, "نماء العقارية", "01 ديسمبر 2026", "6,000 ر.س", <Status key="nama-status" tone="good">مدفوع</Status>],
        [<b key="floria-title">تطوير متجر إلكتروني</b>, "Floria", "28 نوفمبر 2026", "8,500 ر.س", <Status key="floria-status" tone="warn">مستحق</Status>],
        [<b key="afaq-title">إنتاج محتوى شهري</b>, "شركة آفاق", "25 نوفمبر 2026", "4,200 ر.س", <Status key="afaq-status" tone="good">مدفوع</Status>],
        [<b key="tools-title">اشتراك أدوات تشغيل</b>, "مصروفات تشغيلية", "22 نوفمبر 2026", "950 ر.س", <Status key="tools-status">مسجل</Status>]
      ]} />
    </Panel>
    <div className="otto-demo-two">
      <Panel title="توزيع المصروفات">
        {[["رواتب الفريق", "12,000 ر.س"], ["إنتاج وتصوير", "5,800 ر.س"], ["أدوات وبرمجيات", "2,100 ر.س"], ["تشغيل أخرى", "1,400 ر.س"]].map(([a, b]) =>
          <div className="otto-demo-count-row" key={a}><span>{a}</span><b>{b}</b></div>
        )}
      </Panel>
      <Panel title="متابعة التحصيل">
        <div className="otto-demo-finance-total"><strong>12,800 ر.س</strong><span>إجمالي المبالغ المستحقة</span></div>
        <div className="otto-demo-progress"><div><span>تم تحصيله من المستحقات</span><b>64%</b></div><i><em style={{ width: "64%" }} /></i></div>
        <small className="otto-demo-muted">المؤشرات هنا تجريبية ولا تمثل بيانات مالية فعلية.</small>
      </Panel>
    </div>
  </PageFrame>;
}
