"use client";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import Loader from "@/components/ui/loaders";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { format } from "date-fns";
import { BrushCleaning, CalendarClock, ChevronsUp, LogOut, Plus, Printer, Save, Trash } from "lucide-react";
import React, { useEffect } from "react";
import { useState } from "react";
import dynamic from "next/dynamic";
import { Spinner } from "@/components/ui/spinner";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";
import { ProductType } from "../types/product";
import { BranchType } from "../types/databrand";
import { useRouter } from "next/navigation";
import { formatColor } from "@/components/formatcolor/formatColor";

export default function Home() {
  const [po, getpo] = useState(0);
  const [dataBranch, setdataBranch] = useState<BranchType | null>(null);
  const [product, setproduct] = useState<ProductType[]>([]);
  const [tableData, setTableData] = useState<string[][]>([])
  const [date, setDate] = React.useState<Date | undefined>(new Date())
  const [tsize, gettextsize] = useState(10);
  const route = useRouter();

  const [open_add_label, setOpenAddLabel] = useState(false);
  const [open_message, setOpenmessage] = useState(false);
  const [con_logout,setcon_logout] = useState(false);
  const [open_date, setOpenDate] = useState(false);
  const [open_con, setOpencon] = useState(false);
  const [open_conall, setOpenconall] = useState(false);
  const [open_print, setOpenprint] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const [isLoading, setisLoading] = useState<boolean>(false);
  const [isLoading_logout, setisLoading_logout] = useState<boolean>(false);
  const [isLoadingdeletepo, setisLoadingdeletepo] = useState<boolean>(false);
  const [isLoadingdeleteall, setisLoadingdeleteall] = useState<boolean>(false);

  const polist = [...new Set(product.map((item) => item.po))]

  useEffect(() => {
    const fetchData = async () => {
      try {
        await fetchdata();
        // const isHidden = localStorage.getItem("hide_popup_preference");
        // if (!isHidden) {
        //   setOpenmessage(true);
        // }
      } catch (error) {
        toast.add({
          type: "error",
          description: `${error}`,
          priority: "high"
        })
      }
    }
    fetchData();
  }, [])

  // const handConfirm = () => {
  //   if (dontShowAgain) {
  //     localStorage.setItem("hide_popup_preference", "true");
  //   };
  //   setOpenmessage(false);
  // }

  // โหลด Loader2 เฉพาะฝั่งเบราว์เซอร์เท่านั้น ป้องกันปัญหา SSR 100%
  const Loader2 = dynamic(() => import("@/components/ui/labelanimation"), {
    ssr: false,
  });

  const Loadertext = dynamic(() => import("@/components/ui/textrun"), {
    ssr: false,
  });

  const textsize = [
    { label: "10px", value: 10 },
    { label: "12px", value: 12 },
    { label: "14px", value: 14 },
  ]

  // ฟังก์ชันสำหรับแปลงข้อความตารางจาก ITEC รองรับตัวขึ้นบรรทัดใหม่ทุกประเภท
  const processTableData = (text: string) => {
    if (!text) return;

    const clean = (val: string) =>
      val
        ? val
          .trim()
          .replace(/^[“"”\\]+|[“"”\\]+$/g, "")
          .replace(/Smartphone/gi, "")
          .replace(/Tablet/gi, "")
          .replace(/Laptop/gi, "")
          .replace(/Desktop/gi, "")
          .replace(/Printer/gi, "")
          .replace(/Scanner/gi, "")
          .replace(/Projector/gi, "")
          .replace(/Speaker/gi, "")
          .replace(/Microphone/gi, "")
          .replace(/Keyboard/gi, "")
          .replace(/Apple/gi, "")
          .replace(/\s+/g, " ")
          .replace(/F\+/g, "")
          .trim()
        : "";

    // 1. แปลง \r\n และ \r ให้กลายเป็น \n ให้หมดก่อนตัดบรรทัด
    const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

    // 2. ตัดบรรทัด และแยกคอลัมน์ด้วย Tab (\t)
    const rows = normalized
      .trim()
      .split("\n")
      .map((row) => row.split("\t").map(clean))
      .filter((row, index) => {
        // ตรวจสอบว่าไม่ใช่แถวว่าง
        const isNotEmpty = row.some((cell) => cell !== "");

        // ตรวจสอบว่ามีคำที่เป็นหัวตารางหรือไม่
        const isHeader = row.some(
          (cell) => cell.includes("Product (Name)") || cell.includes("Doc No")
        );

        // ตัดแถวว่างทิ้ง และตัดแถวหัวตารางที่โผล่มาซ้ำในชุดต่อๆ ไป (index > 0) ทิ้งอัตโนมัติ
        return isNotEmpty && !(index > 0 && isHeader);
      });

    setTableData(rows);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const clipboardData = e.clipboardData.getData("text");
    processTableData(clipboardData);
  };

  const handleclear = () => {
    setTableData([]);

    const textarea = document.getElementById("textarea-message") as HTMLTextAreaElement | null;
    if (textarea) {
      textarea.value = "";
    }
  }

  const handleLogout = async () => {
    try {
      setisLoading_logout(true);
      const res = await fetch("/api/logout", {
        method: "POST",
      });

      if (res.ok) {
        toast.add({
          type: "success",
          description: "ออกจากระบบเรียบร้อยแล้ว",
        });
        sessionStorage.clear();
        route.push("/login");
        route.refresh();
      } else {
        toast.add({
          type: "error",
          description: "ไม่สามารถออกจากระบบได้",
        });
      }
    } catch (error) {
      toast.add({
        type: "error",
        description: "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์",
      });
    } finally {
      setisLoading_logout(false);
    }
  };

  const saveproduct = async () => {
    setisLoading(true)
    if (!date || date === undefined) {
      toast.add({
        type: "error",
        description: "กรุณาเลือกวันที่ก่อนครับ",
        priority: "high"
      })
      setisLoading(false);
      setOpenDate(true);
      return;
    }

    if (tableData.length <= 1) {
      toast.add({
        type: "error",
        description: "กรุณากรอกข้อมูลให้ครบด้วยครับ",
        priority: "high"
      });
      setisLoading(false);
      return;
    }
    try {
      const items = tableData
        .slice(1)
        .map((row) => row[4]?.replace(/^[“"”\\]+|[“"”\\]+$/g, "").trim())
        .filter(Boolean);
      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items,
          date: date?.toISOString(),
        })
      })
      const dateapi = await response.json();
      if (response.ok) {
        toast.add({
          type: "success",
          description: "บันทึกข้อมูลสำเร็จ",
        })
        fetchdata();
      } else {
        toast.add({
          type: "error",
          description: `${dateapi.message}`,
          priority: "high"
        })
      }

    } catch (error) {
      toast.add({
        type: "error",
        description: `${error} ไม่สามารถส่ง API ไปที่เซิฟเวอร์ได้`,
        priority: "high"
      })
    } finally {
      setOpenAddLabel(false);
      setTableData([]);
      setisLoading(false)
    }
  }

  const fetchdata = async () => {
    setisLoading(true);
    try {
      const response = await fetch("/api/getproducts", {
        method: "GET"
      })

      const data = await response.json();
      if (response.ok) {
        toast.add({
          type: "success",
          description: "เชื่อมต่อเซิฟเวอร์สำเร็จ"
        })
        setproduct(data.data.products);
        setdataBranch(data.data);
      } else {

      }
    } catch (error) {

    } finally {
      setisLoading(false);
    }
  }

  const handleDeletePo = async (poToDelete: number) => {
    setisLoadingdeletepo(true);
    // ถามยืนยันก่อนลบ ป้องกันการกดพลาด
    // const isConfirm = window.confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบสินค้าทั้งหมดใน PO #${poToDelete}?`);
    // if (!isConfirm) return;

    if (!poToDelete) {
      toast.add({
        type: "error",
        description: "ไม่มี PO"
      })
      return;
    }

    try {
      const res = await fetch(`/api/products?po=${poToDelete}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (res.ok) {
        toast.add({
          type: "success",
          description: "ลบ PO สำเร็จ"
        })
        setproduct((prev) => prev.filter((item) => item.po !== poToDelete));
      } else {
        toast.add({
          type: "error",
          description: "ไม่สามารถลบ PO ได้"
        })
      }
    } catch (error) {
      toast.add({
        type: "error",
        description: "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์"
      });
    } finally {
      setOpencon(false);
      setisLoadingdeletepo(false);
    }
  };

  const handleDeleteAll = async () => {
    setisLoadingdeleteall(true);
    try {
      const res = await fetch("/api/products?all=true", {
        method: "DELETE",
      });

      const data = await res.json();

      if (res.ok) {
        toast.add({
          type: "success",
          description: `${data.message}`
        })
        fetchdata();
      } else {
        toast.add({
          type: "error",
          description: `${data.message}`
        })
      }
    } catch (error) {
      toast.add({
        type: "error",
        description: "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์"
      });
    } finally {
      setisLoadingdeleteall(false);
      setOpenconall(false);
    }
  };

  // app/page.tsx

  const handlePrint = () => {
    // setOpenprint(false);
    if (!product || product.length === 0) {
      toast.add({
        type: "error",
        description: "ไม่มีรายการสินค้าให้พิมพ์",
      });
      return;
    }
    setTimeout(() => {
      window.print();
    }, 250);
  };

  return (
    <div>
      {isLoading ? (
        <div>
          <div className="flex justify-center items-center gap-4 text-center py-8 text-zinc-400 text-sm"><Loader /></div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="lg:flex lg:items-center lg:justify-between lg:mt-10 lg:px-50 p-4 space-y-4">
            <div className="print:hidden">
              <h1 className="flex items-center gap-2 text-2xl font-bold">Easy Label <span className="text-yellow-500 rounded-sm">Print</span><ChevronsUp /></h1>
              <p className="text-xs text-gray-500 font-bold">version 1.5 (<span className="animate-rainbow-text">Text Color Update</span>)</p>
            </div>

            <div className="flex print:hidden lg:gap-x-2">
              <Button onClick={() => { setOpenAddLabel(true), setDate(undefined) }} variant="outline">เพิ่ม Label <Plus /></Button>
              <div className={`${product.length === 0 ? "hidden" : "flex gap-x-2"}`}>
                <Button id="label-print-area" onClick={handlePrint} disabled={product.length === 0} variant="outline">PrintLabel <Printer /></Button>
                <Select value={String(tsize)} onValueChange={(val) => gettextsize(Number(val))} disabled={product.length === 0} items={textsize}>
                  <SelectTrigger className="w-full max-w-48 cursor-pointer">
                    <p className="flex items-center gap-1 text-black">ขนาด <SelectValue placeholder="เลือกขนาด" /> px</p>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>ปรับขนาดตัวหนังสือ</SelectLabel>
                      {textsize.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <Button onClick={() => setOpenconall(true)} disabled={product.length === 0} variant="destructive">ลบ Label ทั้งหมด <Trash /></Button>
              </div>
              <Button
                variant="outline"
                onClick={() => {setcon_logout(true)}}
                className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                ออกจากระบบ<LogOut />
              </Button>
            </div>
          </div>
          <hr className="w-full print:hidden" />
          {product.length === 0 ? (
            <div className="flex flex-col justify-center h-screen items-center">
              <div className="flex flex-col items-center justify-center">
                <h1 className="text-2xl"><span className="text-yellow-500 font-bold">Hello</span> {dataBranch?.branch_name}({dataBranch?.branch})</h1>
                <Loadertext />
                <Loader2 />
              </div>
            </div>
          ) : (
            <main className="max-w-7xl mx-auto sm:pt-3 print:p-0 print:m-0 print:max-w-none">
              <div className="mb-2 text-gray-400 flex items-center gap-4 print:hidden">
                <p>วันที่: {new Date(product[product.length - 1].updatedAt).toLocaleDateString("en-CA")}</p>
              </div>
              <div className="flex gap-2 mb-4 print:hidden">
                {polist.map((poNum, index) => (
                  <div key={index}>
                    <Button
                      key={poNum}
                      variant="destructive"
                      size="sm"
                      className="h-8 text-xs font-normal"
                      onClick={() => {
                        getpo(poNum);
                        setOpencon(true);
                      }}
                    >
                      ลบ PO #{poNum} <Trash />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 print:grid-cols-4">
                {product.map((item, index) => {
                  return (
                    <React.Fragment key={item.id || index}>
                      <div
                        style={{ fontSize: `${tsize}px` }} className={`
                    label-card p-2 border border-dashed border-gray-400

                    print:border print:border-dashed print:border-gray-400
                    print:box-border
                  `}>
                        <p className="font-semibold text-center">
                          {formatColor(item.name)}
                        </p>
                        {item.times_in && (
                          <div className="mt-1 border-t border-slate-100 flex items-center justify-center text-xs text-gray-500 font-mono print:text-black">
                            <p><span className="print:hidden">(PO#{item.po})</span>{new Date(item.times_in).toLocaleDateString("en-CA")}</p>
                          </div>
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            </main>
          )}

        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center items-center gap-4 text-center py-8 text-zinc-400 text-sm"><Loader /> กำลังโหลดข้อมูลสินค้า...</div>
      ) : (
        <Dialog open={open_add_label} onOpenChange={setOpenAddLabel}>
          <DialogContent className="w-250 h-150 flex flex-col overflow-scroll">
            <DialogHeader>
              <DialogTitle className="text-2xl flex font-bold">เพิ่ม<span className="flex items-center text-yellow-500">Label<Plus /></span></DialogTitle>
            </DialogHeader>
            <div className="lg:flex lg:justify-between lg:items-center space-y-2">
              <div>
                <p><span className="text-yellow-500 font-bold">Tips:</span> <span className="text-gray-500">กดล้าง Label เพื่อล้างช่องและตาราง Label</span></p>
              </div>
              <div className="flex lg:gap-3">
                <Button variant="destructive" onClick={handleclear}>ล้างช่อง Label <BrushCleaning /></Button>
                <Button variant="outline" onClick={() => setOpenDate(true)}>กรุณาเลือกวันที่ด้วยนะครับ <span><CalendarClock /></span></Button>
                <Button onClick={saveproduct} disabled={tableData.length === 0} variant="outline">บันทึก <Save /></Button>
              </div>
            </div>
            <Field>
              <Textarea onPaste={handlePaste} onChange={(e) => processTableData(e.target.value)} id="textarea-message" placeholder="วางข้อมูลสินค้าเข้าจากแสดงรายการสินค้าเข้าจาก ITEC..." />
            </Field>
            <div>
              <div className="grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
                {tableData.slice(1).map((item, index) => (
                  <div key={index} className="p-1 border border-dashed border-gray-400">
                    <p className="text-sm font-medium text-slate-900 text-center ">{item[4]}</p>
                    <p className="mt-1 border-t border-slate-100 flex items-center justify-center text-xs text-gray-500 font-mono">{date ? format(date, "yyyy-MM-dd") : ""}</p>
                  </div>
                ))}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <Dialog open={open_date} onOpenChange={setOpenDate}>
        <DialogContent className={`w-80`}>
          <DialogHeader>
            <DialogTitle className="text-2xl flex font-bold items-center gap-2">เพิ่มวันที่ <span className="text-yellow-500"><CalendarClock /></span></DialogTitle>
          </DialogHeader>
          <div className="items-center flex flex-col">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-lg border"
              captionLayout="dropdown"
            />
          </div>
          <div className="flex gap-3 justify-end">
            <Button onClick={() => setDate(undefined)} variant="destructive">ล้างวันที่ <BrushCleaning /></Button>
            <Button onClick={() => setOpenDate(false)} variant="outline">บันทึก <Save /></Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={open_con} onOpenChange={setOpencon}>
        <DialogContent className={`w-90`}>
          <DialogHeader>
            <DialogTitle className="text-xl text-red-500 font-bold">ยืนยันการลบ Label</DialogTitle>
            <p>หากลบแล้ว <span className="text-red-500">ไม่สามารถกู้คืนได้อีก!!</span></p>
          </DialogHeader>
          <div className="flex gap-3 justify-end">
            <Button onClick={() => setOpencon(false)} variant="outline">ยกเลิก</Button>
            <Button disabled={isLoadingdeletepo} onClick={() => handleDeletePo(po)} variant="destructive">{isLoadingdeletepo ? (<><Spinner />กำลังลบ...</>) : (<>ลบ</>)}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={open_conall} onOpenChange={setOpenconall}>
        <DialogContent className={`w-90`}>
          <DialogHeader>
            <DialogTitle className="text-xl text-red-500 font-bold">ยืนยันการลบ Label ทั้งหมด</DialogTitle>
            <p>หากลบแล้ว <span className="text-red-500">ไม่สามารถกู้คืนได้อีก!!</span></p>
          </DialogHeader>
          <div className="flex gap-3 justify-end">
            <Button onClick={() => setOpenconall(false)} variant="outline">ยกเลิก</Button>
            <Button disabled={isLoadingdeleteall} onClick={handleDeleteAll} variant="destructive">{isLoadingdeleteall ? (<><Spinner />กำลังลบ...</>) : (<>ลบ</>)}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={con_logout} onOpenChange={setcon_logout}>
        <DialogContent className={`w-90`}>
          <DialogHeader>
            <DialogTitle className="text-xl text-red-500 font-bold">ยืนยันการออกจากระบบ</DialogTitle>
            <p>ต้องการออกจากระบบใช่หรือไม่</p>
          </DialogHeader>
          <div className="flex gap-3 justify-end">
            <Button onClick={() => setcon_logout(false)} variant="outline">ยกเลิก</Button>
            <Button disabled={isLoading_logout} onClick={handleLogout} variant="destructive">{isLoading_logout ? (<><Spinner />กำลังออกจากระบบ...</>) : (<>ออกจากระบบ</>)}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* <Dialog open={open_print} onOpenChange={setOpenprint}>
        <DialogContent className="w-80 print:hidden">
          <DialogHeader>
            <DialogTitle className="text-xl text-yellow-500">คำแนะนำ</DialogTitle>
          </DialogHeader>
          <div>
            <p>แนะนำปรับขนาดกระดาษเป็น 90% ก่อนปริ้นเพื่อความพอดีของ Label</p>
            <p className="text-blue-500">(หรือตามความเหมาะสมครับ)</p>
          </div>
          <div className="flex gap-3 justify-end">
            <Button onClick={() => setOpenprint(false)} variant="outline">ยกเลิก</Button>
            <Button onClick={handlePrint} variant="default">Print</Button>
          </div>
        </DialogContent>
      </Dialog> */}

      {/* <Dialog open={open_message} onOpenChange={setOpenmessage}>
        <DialogContent className="w-180 print:hidden">
          <DialogHeader>
            <DialogTitle className="text-xl text-yellow-500">อัพเดท vertion 1.3</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p>สามารถเลือกขนาดตัวหนังสือได้เลย</p>
              <p className="text-blue-500">(หรือตามความเหมาะสมครับ)</p>
            </div>
            <h1 className="text-xl font-bold">ตัวอย่าง</h1>
            <div className="flex flex-col p-2 items-center">
              <Image
                src="/image/ex2.png"
                width={600}
                height={200}
                alt="ตัวอย่าง"
              />
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <div className="flex items-center gap-2">
              <p>ไม่ต้องแสดงอีก</p>
              <Checkbox
                id="dont-show"
                checked={dontShowAgain}
                onCheckedChange={(checked) => setDontShowAgain(!!checked)}
              />
            </div>
            <Button onClick={handConfirm}>ปิด</Button>
          </div>
        </DialogContent>
      </Dialog> */}
    </div>
  );
}
