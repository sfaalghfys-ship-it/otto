
import React from "react";
import { PageFrame, Metrics, Panel, Status, DataTable } from "./reference-ui";

export default function ReportsPage() {
  return <PageFrame eyebrow="OTTO ANALYTICS" title="التقارير والتحليلات" subtitle="تابع أداء الوكالة والمشاريع والحملات ومؤشرات التشغيل." action="↓ تصدير التقرير">
    <div className="otto-demo-filter"><span>الفترة:</span><Status tone="purple">آخر 30 يومًا</Status><span>النطاق:</span><Status>كل العملاء</Status></div>
    <Metrics items={[
      { label: "المشاريع النشطة", value: "21", note: "عبر جميع الخدمات" },
      { label: "الحملات الإعلانية", value: "7", note: "خلال الفترة" },
      { label: "إجمالي الإنفاق الإعلاني", value: "18,450 ر.س", note: "بيانات تجريبية" },
      { label: "معدل إنجاز المهام", value: "86%", note: "من المهام المسجلة" }
    ]} />
    <div className="otto-demo-two">
      <Panel title="أداء المشاريع" hint="نسبة إنجاز المشاريع حسب الخدمة">
        {[["التسويق العقاري", 88], ["إدارة المحتوى", 76], ["المواقع والمتاجر", 69], ["الحملات الإعلانية", 92]].map(([label, value]) =>
          <div className="otto-demo-progress" key={String(label)}><div><span>{label}</span><b>{value}%</b></div><i><em style={{ width: `${value}%` }} /></i></div>
        )}
      </Panel>
      <Panel title="ملخص أداء الحملات" hint="مؤشرات عرض توضيحية">
        <div className="otto-demo-chart">
          {[42, 58, 48, 76, 63, 88, 72, 96, 68, 82, 91, 74].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}
        </div>
        <div className="otto-demo-chart-labels"><span>الأسبوع الأول</span><span>الأسبوع الثاني</span><span>الأسبوع الثالث</span><span>الأسبوع الرابع</span></div>
      </Panel>
    </div>
    <Panel title="ملخص استخدام OTTO AI" hint="سجل توضيحي لاستهلاك الذكاء الاصطناعي">
      <DataTable headers={["المساحة", "عدد الطلبات", "الرموز المستخدمة", "الحالة"]} rows={[
        ["استوديو المحتوى", "126", "11,672", <Status key="content-status" tone="good">طبيعي</Status>],
        ["مساحة العمل", "84", "9,240", <Status key="workspace-status" tone="good">طبيعي</Status>],
        ["تحليل الحملات", "32", "6,115", <Status key="campaign-status">مراقبة</Status>]
      ]} />
    </Panel>
  </PageFrame>;
}
