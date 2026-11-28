#ifndef IDRAW_H
#define IDRAW_H

class IDraw{
    public:
    IDraw() = default;
    virtual ~IDraw() = default;
    virtual void plot(const int& x, const int& y) = 0;
};

#endif