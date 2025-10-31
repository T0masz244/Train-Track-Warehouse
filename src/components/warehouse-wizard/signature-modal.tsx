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
import { TRAINING_MODULES_MAP, ADDITIONAL_TRAINING_MODULES_MAP } from '@/lib/data';
import { Label } from '../ui/label';
import { Input } from '../ui/input';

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
                className="w-full h-[150px] rounded-lg border bg-background touch-none cursor-crosshair"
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


export function SignatureModal() {
  const { isSignatureModalOpen, closeSignatureModal, signingContext, starters, updateTraining, trainerName } = useApp();
  const starterCanvasRef = useRef<HTMLCanvasElement>(null);
  const trainerCanvasRef = useRef<HTMLCanvasElement>(null);
  const [starterSignatureDrawn, setStarterSignatureDrawn] = useState(false);
  const [trainerSignatureDrawn, setTrainerSignatureDrawn] = useState(false);
  const [guestName, setGuestName] = useState('');
  const { toast } = useToast();

  const starter = starters.find(s => s.id === signingContext?.starterId);
  const isAdditionalModule = signingContext && ADDITIONAL_TRAINING_MODULES_MAP[signingContext.moduleName];
  const isGuest = trainerName === 'Guest';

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

  const clearStarterSignature = () => {
    const canvas = starterCanvasRef.current;
    const context = canvas?.getContext('2d');
    if (canvas && context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
    setStarterSignatureDrawn(false);
  };
  
  const clearTrainerSignature = () => {
    const canvas = trainerCanvasRef.current;
    const context = canvas?.getContext('2d');
    if (canvas && context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
    }
    setTrainerSignatureDrawn(false);
  };
  
  const handleClose = () => {
    setGuestName('');
    closeSignatureModal();
  }

  useEffect(() => {
    if (isSignatureModalOpen) {
      const timer = setTimeout(() => {
        const starterCanvas = starterCanvasRef.current;
        if (starterCanvas) setupCanvas(starterCanvas);
        
        const trainerCanvas = trainerCanvasRef.current;
        if (trainerCanvas) setupCanvas(trainerCanvas);

        clearStarterSignature();
        clearTrainerSignature();
        setGuestName('');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isSignatureModalOpen, isAdditionalModule]);

  const saveSignature = () => {
    if (!starterSignatureDrawn) {
        toast({
            variant: 'destructive',
            title: 'Missing Signature',
            description: 'The starter must provide their signature.',
        });
        return;
    }
    
    if (isGuest && !guestName.trim()) {
      toast({
          variant: 'destructive',
          title: 'Missing Name',
          description: 'Please enter your name to sign off as a guest trainer.',
      });
      return;
    }

    if ((isAdditionalModule || isGuest) && !trainerSignatureDrawn) {
       toast({
            variant: 'destructive',
            title: 'Missing Signature',
            description: 'The trainer must provide their signature.',
        });
        return;
    }

    if (!signingContext || !trainerName) return;

    const starterCanvas = starterCanvasRef.current;
    if (!starterCanvas) return;
    
    const finalTrainerName = isGuest ? guestName : trainerName;

    const starterSignatureData = starterCanvas.toDataURL('image/png');
    const trainerSignatureData = (isAdditionalModule || isGuest) ? trainerCanvasRef.current?.toDataURL('image/png') : null;
    
    const today = new Date();
    const completedDateString = today.toISOString().substring(0, 10);
    
    const allModulesMap = { ...TRAINING_MODULES_MAP, ...ADDITIONAL_TRAINING_MODULES_MAP };
    const moduleInfo = allModulesMap[signingContext.moduleName];
    const renewalDays = moduleInfo?.daysToRenew;
            
    let renewalDateString: string | null = null;
    if (renewalDays !== undefined && renewalDays > 0) {
      const renewalDate = new Date(today);
      renewalDate.setDate(renewalDate.getDate() + renewalDays);
      renewalDateString = renewalDate.toISOString().substring(0, 10);
    }

    const newTrainingState = {
        completed: true,
        signedBy: finalTrainerName,
        completedDate: completedDateString,
        starterSignature: starterSignatureData,
        trainerSignature: trainerSignatureData,
        renewalDate: renewalDateString,
    };

    updateTraining(signingContext.starterId, signingContext.moduleName, newTrainingState);
    toast({
        title: 'Training Completed',
        description: `"${signingContext.moduleName}" for ${starter?.name} has been signed off.`,
    })
    handleClose();
  }

  const trainerTitle = isGuest ? 'Guest Trainer Signature' : `Trainer Signature (${trainerName})`;

  return (
    <Dialog open={isSignatureModalOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <DialogTitle className="text-xl">Training Module Sign-Off</DialogTitle>
          <DialogDescription>
            {isAdditionalModule || isGuest ? "Both starter and trainer must sign to confirm completion of:" : "New starter must sign for completion of:"}
            <br/>
            <span className="font-semibold text-primary">{signingContext?.moduleName}</span>
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 my-4">
            <SignaturePad 
                title={`New Starter Signature (${starter?.name})`} 
                canvasRef={starterCanvasRef} 
                onDraw={() => setStarterSignatureDrawn(true)}
                clear={clearStarterSignature}
                signatureDrawn={starterSignatureDrawn}
            />
            {(isAdditionalModule || isGuest) && (
              <>
                {isGuest && (
                  <div className="grid w-full gap-1.5">
                    <Label htmlFor="guest-name-input">Your Name (Guest Trainer)</Label>
                    <Input 
                      id="guest-name-input"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Enter your full name"
                    />
                  </div>
                )}
                <SignaturePad 
                    title={trainerTitle}
                    canvasRef={trainerCanvasRef} 
                    onDraw={() => setTrainerSignatureDrawn(true)}
                    clear={clearTrainerSignature}
                    signatureDrawn={trainerSignatureDrawn}
                />
              </>
            )}
        </div>
        <DialogFooter className="grid grid-cols-2 gap-2">
          <Button type="button" onClick={saveSignature} disabled={!starterSignatureDrawn} className="w-full">
            Save & Complete
          </Button>
           <Button type="button" variant="outline" onClick={handleClose} className="w-full">
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
