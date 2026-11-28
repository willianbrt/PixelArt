#ifndef SQUARETIP_H
#define SQUARETIP_H

#include "../../interfaces/IBrushTip/IBrushTip.h"
#include "../SquareRasterize/SquareRasterize.h"

class SquareTip : public IBrushTip {
private:
    float _rad;
    int _size;
    Transformation _transform;
    
    Surface* _surface;
public:
    ~SquareTip();
    SquareTip();
    TYPE_BRUSH_TIP getType() override;
    Surface* getMask() override;
    
    void setSize(int& size) override;
    void setRotate(float& rad) override;
    int getSize() override;
    float getRotate() override;
    Transformation getTransformation() override;
};
#endif