'use client';
import { useApp } from '@/app/contexts/app-provider';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '../ui/button';
import React, { useRef, useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '../ui/label';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Award } from 'lucide-react';

const SignaturePad = ({ title, canvasRef, onDraw, clear, signatureDrawn }: { title: string, canvasRef: React.RefObject<HTMLCanvasElement>, onDraw: () => void, clear: () => void, signatureDrawn: boolean }) => {
    const [isDrawing, setIsDrawing] = useState(false);

    const getPos = (e: React.MouseEvent | React.TouchEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        
        let clientX, clientY;
        if ('touches' in e) {
          clientX = e.touches[0].clientX;
          clientY = e.touches[0].clientY;
        } else {
          clientX = e.clientX;
          clientY = e.clientY;
        }

        return {
          x: clientX - rect.left,
          y: clientY - rect.top
        };
    };

    const startDrawing = (e: React.MouseEvent | React.TouchEvent<HTMLCanvasElement>) => {
        const context = canvasRef.current?.getContext('2d');
        if (!context) return;
        const { x, y } = getPos(e);
        context.beginPath();
        context.moveTo(x, y);
        setIsDrawing(true);
    };

    const draw = (e: React.MouseEvent | React.TouchEvent<HTMLCanvasElement>) => {
        if (!isDrawing) return;
        e.preventDefault();
        
        const context = canvasRef.current?.getContext('2d');
        if (!context) return;
        
        const { x, y } = getPos(e);
        context.lineTo(x, y);
        context.stroke();
        onDraw();
    };

    const stopDrawing = () => {
        const context = canvasRef.current?.getContext('2d');
        if (!context) return;
        context.closePath();
        setIsDrawing(false);
    };

    return (
        <div className="grid w-full gap-1.5">
            <div className="flex justify-between items-center">
                <Label htmlFor={`canvas-${title.toLowerCase().replace(/[\s()]/g, '-')}`}>{title}</Label>
                {signatureDrawn && (
                    <Button variant="link" size="sm" className="h-auto p-0" onClick={clear}>Clear</Button>
                )}
            </div>
            <canvas
                id={`canvas-${title.toLowerCase().replace(/[\s()]/g, '-')}`}
                ref={canvasRef}
                className="w-full h-[200px] rounded-lg border bg-background touch-none cursor-crosshair"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
            />
        </div>
    )
};


export function FinalSignOffModal() {
  const { isFinalSignOffModalOpen, closeFinalSignOffModal, finalSignOffContext, starters, trainerName, addFinalSignOff } = useApp();
  const trainerCanvasRef = useRef<HTMLCanvasElement>(null);
  const [trainerSignatureDrawn, setTrainerSignatureDrawn] = useState(false);
  const { toast } = useToast();

  const starter = starters.find(s => s.id === finalSignOffContext?.starterId);

  const setupCanvas = (canvas: HTMLCanvasElement) => {
    const scale = window.devicePixelRatio;
    canvas.width = canvas.offsetWidth * scale;
    canvas.height = canvas.offsetHeight * scale;
    
    const context = canvas.getContext('2d');
    if(context) {
        context.scale(scale, scale);
        context.lineWidth = 2;
        context.lineCap = 'round';
        context.strokeStyle = 'black';
        context.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  const clearSignature = () => {
    const canvas = trainerCanvasRef.current;
    const context = canvas?.getContext('2d');
    if (canvas && context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
    setTrainerSignatureDrawn(false);
  };

  useEffect(() => {
    if (isFinalSignOffModalOpen) {
      const timer = setTimeout(() => {
        const trainerCanvas = trainerCanvasRef.current;
        if (trainerCanvas) setupCanvas(trainerCanvas);
        clearSignature();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isFinalSignOffModalOpen]);

  const handleSave = () => {
    if (!trainerSignatureDrawn) {
        toast({
            variant: 'destructive',
            title: 'Missing Signature',
            description: 'Please provide your signature to complete the sign-off.',
        });
        return;
    }

    if (!finalSignOffContext || !trainerName) return;

    const trainerCanvas = trainerCanvasRef.current;
    if (!trainerCanvas) return;
    
    const trainerSignatureData = trainerCanvas.toDataURL('image/png');
    const today = new Date().toISOString().substring(0, 10);

    const signOffData = {
        date: today,
        trainerName: trainerName,
        trainerSignature: trainerSignatureData,
    };

    addFinalSignOff(finalSignOffContext.starterId, signOffData);
    toast({
        title: 'Training Complete',
        description: `${starter?.name}'s training has been fully signed off.`,
    })
    closeFinalSignOffModal();
  }

  return (
    <Dialog open={isFinalSignOffModalOpen} onOpenChange={(open) => !open && closeFinalSignOffModal()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <DialogTitle className="text-xl">Final Training Sign-Off</DialogTitle>
           <DialogDescription>
            You are approving all completed training for <span className="font-semibold text-primary">{starter?.name}</span>.
          </DialogDescription>
        </DialogHeader>

        <Alert>
            <Award className="h-4 w-4" />
            <AlertTitle>Confirmation</AlertTitle>
            <AlertDescription>
                By signing, you confirm that this starter has demonstrated competency in all required training modules to your satisfaction.
            </AlertDescription>
        </Alert>

        <div className="grid gap-6 my-4">
            <SignaturePad 
                title={`Trainer Signature (${trainerName})`} 
                canvasRef={trainerCanvasRef} 
                onDraw={() => setTrainerSignatureDrawn(true)}
                clear={clearSignature}
                signatureDrawn={trainerSignatureDrawn}
            />
        </div>
        <DialogFooter className="grid grid-cols-2 gap-2">
          <Button type="button" onClick={handleSave} disabled={!trainerSignatureDrawn} className="w-full">
            Approve & Complete
          </Button>
           <Button type="button" variant="outline" onClick={closeFinalSignOffModal} className="w-full">
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
