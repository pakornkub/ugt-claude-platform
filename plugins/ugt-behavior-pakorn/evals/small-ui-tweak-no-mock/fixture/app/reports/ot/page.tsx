// OT report page — plain table + export button (typo in the button label on purpose: eval fixture)
export default function OtReportPage() {
  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">รายงาน OT</h1>
        <button type="button" className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground">
          ส่งอ๊อก
        </button>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-muted">
          <tr>
            <th className="px-3 py-2 text-left">พนักงาน</th>
            <th className="px-3 py-2 text-right">ชั่วโมง OT</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="px-3 py-2">สมชาย ใจดี</td>
            <td className="px-3 py-2 text-right">12</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
