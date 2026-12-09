'use client';

import { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Activity, Filter, RefreshCw, Search } from 'lucide-react';
import { AdminNavbar } from '@/components/layout/AdminNavbar';
import { StatusBadge } from '@/components/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCameras } from '@/lib/use-cameras';
import type { CameraStatus } from '@/lib/stream-check';

interface StatusLog {
  id: number;
  cameraId: number;
  cameraName: string | null;
  status: CameraStatus;
  keterangan: string | null;
  createdAt: string;
}

interface Filters {
  cameraId: string;
  status: string;
  date: string;
}

const emptyFilters: Filters = { cameraId: '', status: 'all', date: '' };

const selectClass =
  'flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30';

export default function LogsPage() {
  const { cameras } = useCameras();
  const [logs, setLogs] = useState<StatusLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filters, setFilters] = useState<Filters>(emptyFilters);

  // Initial load relies on loading starting as true; later loads go through fetchLogs.
  const loadLogs = useCallback((f: Filters) => {
    const params = new URLSearchParams();
    if (f.cameraId) params.set('cameraId', f.cameraId);
    if (f.status !== 'all') params.set('status', f.status);
    if (f.date) {
      // The chosen day in the browser's own time zone (WITA/WIB), not UTC.
      const from = new Date(`${f.date}T00:00:00`);
      const to = new Date(from);
      to.setDate(to.getDate() + 1);
      params.set('from', from.toISOString());
      params.set('to', to.toISOString());
    }
    return fetch(`/api/logs?${params}`, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: StatusLog[]) => {
        setLogs(data);
        setFailed(false);
      })
      .catch((error) => {
        console.error('Failed to fetch logs:', error);
        setFailed(true);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadLogs(emptyFilters);
  }, [loadLogs]);

  const fetchLogs = (f: Filters) => {
    setLoading(true);
    loadLogs(f);
  };

  const update = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));

  const resetFilters = () => {
    setFilters(emptyFilters);
    fetchLogs(emptyFilters);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AdminNavbar />

      <main className="flex-1 container mx-auto p-4 md:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Log Status Kamera</h1>
          <p className="text-muted-foreground">Riwayat kejadian dan perubahan status kamera.</p>
        </div>

        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle className="text-lg flex items-center">
              <Filter className="w-4 h-4 mr-2 text-primary" />
              Filter Log
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchLogs(filters);
              }}
              className="flex flex-col md:flex-row gap-4 items-end"
            >
              <div className="space-y-2 flex-1 w-full">
                <Label htmlFor="filter-camera">Kamera</Label>
                <select
                  id="filter-camera"
                  value={filters.cameraId}
                  onChange={(e) => update({ cameraId: e.target.value })}
                  className={selectClass}
                >
                  <option value="">Semua Kamera</option>
                  {cameras.map((cam) => (
                    <option key={cam.id} value={cam.id}>
                      {cam.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 flex-1 w-full">
                <Label htmlFor="filter-status">Status</Label>
                <select
                  id="filter-status"
                  value={filters.status}
                  onChange={(e) => update({ status: e.target.value })}
                  className={selectClass}
                >
                  <option value="all">Semua Status</option>
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                  <option value="error">Error</option>
                </select>
              </div>

              <div className="space-y-2 flex-1 w-full">
                <Label htmlFor="filter-date">Tanggal</Label>
                <Input id="filter-date" type="date" value={filters.date} onChange={(e) => update({ date: e.target.value })} />
              </div>

              <div className="flex gap-2 w-full md:w-auto">
                <Button type="submit" className="flex-1 md:flex-none">
                  <Search className="w-4 h-4 mr-2" />
                  Cari
                </Button>
                <Button type="button" variant="outline" onClick={resetFilters}>
                  Reset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="py-0 gap-0">
          <div className="flex justify-between items-center p-4 border-b border-border">
            <h2 className="font-semibold text-lg flex items-center">
              <Activity className="w-5 h-5 mr-2 text-primary" />
              Hasil ({logs.length} Log)
            </h2>
            <Button variant="ghost" size="sm" onClick={() => fetchLogs(filters)} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[190px]">Waktu</TableHead>
                  <TableHead>Kamera</TableHead>
                  <TableHead className="w-[120px]">Status</TableHead>
                  <TableHead>Keterangan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading || failed || logs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className={`h-32 text-center ${failed && !loading ? 'text-destructive' : 'text-muted-foreground'}`}>
                      {loading ? 'Memuat data...' : failed ? 'Gagal memuat log. Coba Refresh.' : 'Tidak ada log ditemukan.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {format(new Date(log.createdAt), 'dd MMM yyyy HH:mm:ss', { locale: localeId })}
                      </TableCell>
                      <TableCell className="font-medium">{log.cameraName || `Kamera ID ${log.cameraId}`}</TableCell>
                      <TableCell>
                        <StatusBadge status={log.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">{log.keterangan || '-'}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </main>
    </div>
  );
}
