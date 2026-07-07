'use client';

import { useState, useEffect } from 'react';
import { AdminNavbar } from '@/components/layout/AdminNavbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { Activity, Search, RefreshCw, Filter } from 'lucide-react';

interface StatusLog {
  id: number;
  cameraId: number;
  cameraName: string;
  status: string;
  keterangan: string;
  createdAt: string;
}

interface Camera {
  id: number;
  nama: string;
}

export default function LogsPage() {
  const [logs, setLogs] = useState<StatusLog[]>([]);
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [filterCamera, setFilterCamera] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDate, setFilterDate] = useState<string>('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterCamera) params.append('cameraId', filterCamera);
      if (filterStatus !== 'all') params.append('status', filterStatus);
      if (filterDate) params.append('startDate', filterDate);
      if (filterDate) params.append('endDate', filterDate);

      const res = await fetch(`/api/logs?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCameras = async () => {
    try {
      const res = await fetch('/api/cameras');
      if (res.ok) {
        const data = await res.json();
        setCameras(data);
      }
    } catch (error) {
      console.error('Failed to fetch cameras:', error);
    }
  };

  useEffect(() => {
    fetchCameras();
    fetchLogs();
  }, []);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLogs();
  };

  const clearFilters = () => {
    setFilterCamera('');
    setFilterStatus('all');
    setFilterDate('');
    // Need to use setTimeout to ensure state is updated before fetching
    setTimeout(() => {
      fetchLogs();
    }, 0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-50">
      <AdminNavbar />
      
      <main className="flex-1 container mx-auto p-4 md:p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Log Status Kamera</h1>
          <p className="text-zinc-400">Riwayat kejadian dan perubahan status kamera.</p>
        </div>

        <Card className="border-zinc-800 bg-zinc-900/50">
          <CardHeader className="pb-4 border-b border-zinc-800/50">
            <CardTitle className="text-lg flex items-center">
              <Filter className="w-4 h-4 mr-2 text-blue-500" />
              Filter Log
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <form onSubmit={handleFilter} className="flex flex-col md:flex-row gap-4 items-end">
              <div className="space-y-2 flex-1 w-full">
                <label className="text-sm font-medium text-zinc-300">Kamera</label>
                <select 
                  value={filterCamera} 
                  onChange={(e) => setFilterCamera(e.target.value)}
                  className="flex h-10 w-full items-center justify-between rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Semua Kamera</option>
                  {cameras.map(cam => (
                    <option key={cam.id} value={cam.id}>{cam.nama}</option>
                  ))}
                </select>
              </div>
              
              <div className="space-y-2 flex-1 w-full">
                <label className="text-sm font-medium text-zinc-300">Status</label>
                <select 
                  value={filterStatus} 
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="flex h-10 w-full items-center justify-between rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Semua Status</option>
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                  <option value="error">Error</option>
                </select>
              </div>

              <div className="space-y-2 flex-1 w-full">
                <label className="text-sm font-medium text-zinc-300">Tanggal</label>
                <Input 
                  type="date" 
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="bg-zinc-950 border-zinc-800 text-zinc-300"
                />
              </div>

              <div className="flex space-x-2 w-full md:w-auto">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white flex-1 md:flex-none">
                  <Search className="w-4 h-4 mr-2" />
                  Cari
                </Button>
                <Button type="button" variant="outline" onClick={clearFilters} className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white">
                  Reset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-900/50 overflow-hidden">
          <div className="flex justify-between items-center p-4 border-b border-zinc-800">
            <h3 className="font-semibold text-lg flex items-center">
              <Activity className="w-5 h-5 mr-2 text-blue-500" />
              Hasil ({logs.length} Log)
            </h3>
            <Button variant="ghost" size="sm" onClick={fetchLogs} disabled={loading} className="text-zinc-400 hover:text-white">
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
          
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-zinc-950/50">
                <TableRow className="border-zinc-800 hover:bg-transparent">
                  <TableHead className="w-[180px] text-zinc-400">Waktu</TableHead>
                  <TableHead className="text-zinc-400">Kamera</TableHead>
                  <TableHead className="w-[120px] text-zinc-400">Status</TableHead>
                  <TableHead className="text-zinc-400">Keterangan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-zinc-500">
                      Memuat data...
                    </TableCell>
                  </TableRow>
                ) : logs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-zinc-500">
                      Tidak ada log ditemukan.
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log) => (
                    <TableRow key={log.id} className="border-zinc-800 hover:bg-zinc-800/30">
                      <TableCell className="font-mono text-xs text-zinc-400">
                        {format(new Date(log.createdAt), 'dd MMM yyyy HH:mm:ss')}
                      </TableCell>
                      <TableCell className="font-medium">{log.cameraName || `Kamera ID ${log.cameraId}`}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={log.status === 'online' ? 'default' : 'destructive'}
                          className={log.status === 'online' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : ''}
                        >
                          {log.status.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-zinc-400">{log.keterangan || '-'}</TableCell>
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
